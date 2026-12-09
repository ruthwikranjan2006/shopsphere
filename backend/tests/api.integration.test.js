process.env.NODE_ENV = 'test';

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/database.js';

let server;
let baseUrl;

const createdIds = {
  userIds: [],
  categoryIds: [],
  productIds: [],
  couponIds: [],
  orderIds: [],
};

async function api(path, { method = 'GET', token, body } = {}) {
  const headers = {};
  if (token) headers.Authorization = `Bearer ${token}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';

  const res = await fetch(`${baseUrl}${path}`, {
    method,
    headers,
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const text = await res.text();
  let json = null;
  try {
    json = JSON.parse(text);
  } catch {
    json = text;
  }
  return { status: res.status, body: json, headers: res.headers };
}

describe('ShopSphere Backend API Integration Tests', () => {
  let adminToken;
  let adminEmail;
  let customerAToken;
  let customerAId;
  let customerAEmail;
  let customerBToken;
  let customerBId;
  let testCategoryId;
  let testProductId;
  let testAddressId;
  let testOrderId;
  let testReviewId;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        const addr = server.address();
        baseUrl = `http://127.0.0.1:${addr.port}/api`;
        resolve();
      });
    });

    // Provision isolated test admin user
    adminEmail = `test-admin-${Date.now()}@test.shopsphere.local`;
    const adminPass = 'AdminTestPass!2026';
    const adminHash = await bcrypt.hash(adminPass, 10);
    const admin = await prisma.user.create({
      data: {
        name: 'Integration Test Admin',
        email: adminEmail,
        passwordHash: adminHash,
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
      },
    });
    createdIds.userIds.push(admin.id);

    const loginRes = await api('/auth/login', {
      method: 'POST',
      body: { email: adminEmail, password: adminPass },
    });
    assert.equal(loginRes.status, 200);
    adminToken = loginRes.body.data.token;
  });

  after(async () => {
    // Clean up test records in dependency order
    if (createdIds.orderIds.length > 0) {
      await prisma.order.deleteMany({ where: { id: { in: createdIds.orderIds } } });
    }
    if (createdIds.productIds.length > 0) {
      await prisma.review.deleteMany({ where: { productId: { in: createdIds.productIds } } });
      await prisma.inventoryMovement.deleteMany({ where: { productId: { in: createdIds.productIds } } });
      await prisma.product.deleteMany({ where: { id: { in: createdIds.productIds } } });
    }
    if (createdIds.categoryIds.length > 0) {
      await prisma.category.deleteMany({ where: { id: { in: createdIds.categoryIds } } });
    }
    if (createdIds.couponIds.length > 0) {
      await prisma.coupon.deleteMany({ where: { id: { in: createdIds.couponIds } } });
    }
    if (createdIds.userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: createdIds.userIds } } });
    }

    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('GET /api/health returns 200 and connected database', async () => {
    const res = await api('/health');
    assert.equal(res.status, 200);
    assert.equal(res.body.success, true);
    assert.equal(res.body.data.database, 'connected');
  });

  it('Auth lifecycle: register, duplicate email, login, me, password reset', async () => {
    customerAEmail = `cust-a-${Date.now()}@test.shopsphere.local`;
    const regA = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Customer Alpha', email: customerAEmail, password: 'Password123!' },
    });
    assert.equal(regA.status, 201);
    assert.equal(regA.body.data.user.role, 'CUSTOMER');
    customerAToken = regA.body.data.token;
    customerAId = regA.body.data.user.id;
    createdIds.userIds.push(customerAId);

    const dup = await api('/auth/register', {
      method: 'POST',
      body: { name: 'Dup Alpha', email: customerAEmail, password: 'Password123!' },
    });
    assert.equal(dup.status, 409);

    const badPass = await api('/auth/login', {
      method: 'POST',
      body: { email: customerAEmail, password: 'WrongPassword' },
    });
    assert.equal(badPass.status, 401);

    const noToken = await api('/auth/me');
    assert.equal(noToken.status, 401);

    const me = await api('/auth/me', { token: customerAToken });
    assert.equal(me.status, 200);
    assert.equal(me.body.data.user.email, customerAEmail);

    // Register Customer B for ownership tests
    const regB = await api('/auth/register', {
      method: 'POST',
      body: {
        name: 'Customer Beta',
        email: `cust-b-${Date.now()}@test.shopsphere.local`,
        password: 'Password123!',
      },
    });
    assert.equal(regB.status, 201);
    customerBToken = regB.body.data.token;
    customerBId = regB.body.data.user.id;
    createdIds.userIds.push(customerBId);

    // Password reset with expiring hashed token
    const rawReset = crypto.randomBytes(16).toString('hex');
    const tokenHash = crypto.createHash('sha256').update(rawReset).digest('hex');
    await prisma.user.update({
      where: { id: customerBId },
      data: {
        passwordResetTokenHash: tokenHash,
        passwordResetExpiresAt: new Date(Date.now() + 10 * 60 * 1000),
      },
    });

    const resetRes = await api('/auth/reset-password', {
      method: 'POST',
      body: { token: rawReset, newPassword: 'NewPassword456!' },
    });
    assert.equal(resetRes.status, 200);

    // Reusing consumed token fails
    const reuseRes = await api('/auth/reset-password', {
      method: 'POST',
      body: { token: rawReset, newPassword: 'AnotherPassword789!' },
    });
    assert.equal(reuseRes.status, 400);
  });

  it('Users & RBAC: prevents privilege escalation and enforces admin role', async () => {
    const escalation = await api('/users/me', {
      method: 'PATCH',
      token: customerAToken,
      body: { role: 'ADMIN' },
    });
    assert.equal(escalation.status, 400);

    const forbiddenAdminList = await api('/users', { token: customerAToken });
    assert.equal(forbiddenAdminList.status, 403);

    const adminList = await api('/users', { token: adminToken });
    assert.equal(adminList.status, 200);

    // Suspend & reactivate Customer B
    const suspend = await api(`/users/${customerBId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { accountStatus: 'SUSPENDED' },
    });
    assert.equal(suspend.status, 200);

    const blockedMe = await api('/auth/me', { token: customerBToken });
    assert.equal(blockedMe.status, 403);

    const reactivate = await api(`/users/${customerBId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { accountStatus: 'ACTIVE' },
    });
    assert.equal(reactivate.status, 200);
  });

  it('Addresses: CRUD and ownership enforcement', async () => {
    const createAddr = await api('/addresses', {
      method: 'POST',
      token: customerAToken,
      body: {
        fullName: 'Customer Alpha',
        phone: '+14155550101',
        addressLine: '100 Market St',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        addressType: 'HOME',
        isDefault: true,
      },
    });
    assert.equal(createAddr.status, 201);
    testAddressId = createAddr.body.data.address.id;

    // Customer B cannot update Customer A's address
    const crossUpdate = await api(`/addresses/${testAddressId}`, {
      method: 'PATCH',
      token: customerBToken,
      body: { city: 'Boston' },
    });
    assert.equal(crossUpdate.status, 403);
  });

  it('Categories & Products: admin CRUD, publish visibility, and FK restriction', async () => {
    const catSlug = `test-cat-${Date.now()}`;
    const createCat = await api('/categories', {
      method: 'POST',
      token: adminToken,
      body: { name: 'Test Collection', slug: catSlug, description: 'Integration category' },
    });
    assert.equal(createCat.status, 201);
    testCategoryId = createCat.body.data.category.id;
    createdIds.categoryIds.push(testCategoryId);

    const createProd = await api('/products', {
      method: 'POST',
      token: adminToken,
      body: {
        sku: `TEST-SKU-${Date.now()}`,
        name: 'Integration Ceramic Tray',
        description: 'Minimalist stoneware tray for testing.',
        price: 120,
        discountPrice: 100,
        categoryId: testCategoryId,
        stockQuantity: 10,
        status: 'DRAFT',
        images: [{ imageUrl: '/images/products/ceramic-vessel.svg', displayOrder: 0 }],
      },
    });
    assert.equal(createProd.status, 201);
    testProductId = createProd.body.data.product.id;
    createdIds.productIds.push(testProductId);

    // DRAFT product hidden from public
    const hiddenRes = await api(`/products/${testProductId}`);
    assert.equal(hiddenRes.status, 404);

    // Publish product
    const pubRes = await api(`/products/${testProductId}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'PUBLISHED' },
    });
    assert.equal(pubRes.status, 200);

    const publicRes = await api(`/products/${testProductId}`);
    assert.equal(publicRes.status, 200);
    assert.equal(publicRes.body.data.product.discountPrice, 100);

    // Cannot delete category containing products
    const deleteNonEmpty = await api(`/categories/${testCategoryId}`, {
      method: 'DELETE',
      token: adminToken,
    });
    assert.equal(deleteNonEmpty.status, 409);
  });

  it('Cart, Wishlist, Coupons, and Transactional COD Checkout + Cancellation', async () => {
    // Empty cart checkout rejected
    const emptyCheckout = await api('/checkout', {
      method: 'POST',
      token: customerAToken,
      body: { addressId: testAddressId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(emptyCheckout.status, 400);

    // Save to wishlist and move to cart
    const wishAdd = await api('/wishlist/items', {
      method: 'POST',
      token: customerAToken,
      body: { productId: testProductId },
    });
    assert.equal(wishAdd.status, 201);

    const moveRes = await api(`/wishlist/items/${testProductId}/move-to-cart`, {
      method: 'POST',
      token: customerAToken,
    });
    assert.equal(moveRes.status, 200);
    assert.equal(moveRes.body.data.cart.subtotal, 100);

    // Update quantity to 2 (subtotal = $200, qualifies for WINTER15 and free shipping)
    const qtyRes = await api(`/cart/items/${testProductId}`, {
      method: 'PATCH',
      token: customerAToken,
      body: { quantity: 2 },
    });
    assert.equal(qtyRes.status, 200);
    assert.equal(qtyRes.body.data.cart.subtotal, 200);

    // Exceeding stock rejected
    const overStock = await api(`/cart/items/${testProductId}`, {
      method: 'PATCH',
      token: customerAToken,
      body: { quantity: 50 },
    });
    assert.equal(overStock.status, 400);

    // Create test coupon
    const code = `TEST15_${Date.now()}`;
    const createCoupon = await api('/coupons', {
      method: 'POST',
      token: adminToken,
      body: {
        code,
        discountType: 'PERCENTAGE',
        discountValue: 15,
        minOrderValue: 100,
        startDate: new Date(Date.now() - 60000).toISOString(),
        expiryDate: new Date(Date.now() + 86400000).toISOString(),
        usageLimit: 5,
      },
    });
    assert.equal(createCoupon.status, 201);
    createdIds.couponIds.push(createCoupon.body.data.coupon.id);

    // Cross-user address checkout rejected
    const badAddrOrder = await api('/checkout', {
      method: 'POST',
      token: customerBToken,
      body: { addressId: testAddressId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(badAddrOrder.status, 403);

    // Place valid COD order
    const orderRes = await api('/checkout', {
      method: 'POST',
      token: customerAToken,
      body: {
        addressId: testAddressId,
        couponCode: code,
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    });
    assert.equal(orderRes.status, 201);
    const order = orderRes.body.data.order;
    testOrderId = order.id;
    createdIds.orderIds.push(testOrderId);

    assert.equal(order.subtotal, 200);
    assert.equal(order.discount, 30);
    assert.equal(order.shippingCost, 0);
    assert.equal(order.total, 170);
    assert.equal(order.paymentStatus, 'PENDING');
    assert.equal(order.payment.paymentMethod, 'CASH_ON_DELIVERY');

    // Verify stock decremented from 10 -> 8 and cart cleared
    const prodAfter = await api(`/products/${testProductId}`);
    assert.equal(prodAfter.body.data.product.stockQuantity, 8);
    const cartAfter = await api('/cart', { token: customerAToken });
    assert.equal(cartAfter.body.data.cart.items.length, 0);

    // Ownership check on order & payment
    const crossOrder = await api(`/orders/${testOrderId}`, { token: customerBToken });
    assert.equal(crossOrder.status, 403);
    const crossPay = await api(`/payments/order/${testOrderId}`, { token: customerBToken });
    assert.equal(crossPay.status, 403);

    // Customer A submits eligible review; Customer B (no purchase) rejected
    const ineligibleReview = await api('/reviews', {
      method: 'POST',
      token: customerBToken,
      body: { productId: testProductId, rating: 5, comment: 'Never bought it.' },
    });
    assert.equal(ineligibleReview.status, 403);

    const eligibleReview = await api('/reviews', {
      method: 'POST',
      token: customerAToken,
      body: { productId: testProductId, rating: 5, comment: 'Clean matte ceramic finish.' },
    });
    assert.equal(eligibleReview.status, 201);
    testReviewId = eligibleReview.body.data.review.id;

    // Admin moderates review -> Approved
    const modRes = await api(`/reviews/${testReviewId}/moderate`, {
      method: 'PATCH',
      token: adminToken,
      body: { status: 'APPROVED' },
    });
    assert.equal(modRes.status, 200);

    const pubReviews = await api(`/reviews/product/${testProductId}`);
    assert.equal(pubReviews.status, 200);
    assert.equal(pubReviews.body.data.reviews.length, 1);

    // Customer A cancels order -> stock restored from 8 -> 10
    const cancelRes = await api(`/orders/${testOrderId}/cancel`, {
      method: 'POST',
      token: customerAToken,
    });
    assert.equal(cancelRes.status, 200);
    assert.equal(cancelRes.body.data.order.orderStatus, 'CANCELLED');
    assert.equal(cancelRes.body.data.order.stockRestored, true);

    const prodRestored = await api(`/products/${testProductId}`);
    assert.equal(prodRestored.body.data.product.stockQuantity, 10);

    // Duplicate cancel prevented
    const secondCancel = await api(`/orders/${testOrderId}/cancel`, {
      method: 'POST',
      token: customerAToken,
    });
    assert.equal(secondCancel.status, 400);
  });

  it('Admin inventory, notifications, and reports endpoints', async () => {
    const adjustBad = await api(`/inventory/${testProductId}/adjust`, {
      method: 'POST',
      token: adminToken,
      body: { quantityChange: -999, movementType: 'ADJUSTMENT', reason: 'Invalid negative test' },
    });
    assert.equal(adjustBad.status, 400);

    const adjustOk = await api(`/inventory/${testProductId}/adjust`, {
      method: 'POST',
      token: adminToken,
      body: { quantityChange: 5, movementType: 'RESTOCK', reason: 'Test restock' },
    });
    assert.equal(adjustOk.status, 200);
    assert.equal(adjustOk.body.data.product.stockQuantity, 15);

    const notifs = await api('/notifications', { token: adminToken });
    assert.equal(notifs.status, 200);

    const overview = await api('/admin/reports/overview', { token: adminToken });
    assert.equal(overview.status, 200);
    assert.ok(overview.body.data.metrics.totalProducts >= 1);

    const csvRes = await api('/admin/reports/export?report=sales', { token: adminToken });
    assert.equal(csvRes.status, 200);
    assert.ok(csvRes.headers.get('content-type').includes('text/csv'));
  });
});
