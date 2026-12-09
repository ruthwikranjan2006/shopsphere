process.env.NODE_ENV = 'test';

import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import bcrypt from 'bcrypt';
import app from '../src/app.js';
import prisma from '../src/config/database.js';

let server;
let baseUrl;

const created = {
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
  return { status: res.status, body: json };
}

describe('Phase 7: Checkout, Payment, Concurrency & Inventory Transactions', () => {
  let adminToken;
  let userAToken;
  let userAId;
  let userAAddrId;
  let userBToken;
  let userBId;
  let userBAddrId;
  let categoryId;
  let prodOneId;
  let prodTwoId;

  before(async () => {
    await new Promise((resolve) => {
      server = app.listen(0, () => {
        baseUrl = `http://127.0.0.1:${server.address().port}/api`;
        resolve();
      });
    });

    const adminEmail = `p7-admin-${Date.now()}@test.shopsphere.local`;
    const adminPass = 'AdminP7Pass!2026';
    const admin = await prisma.user.create({
      data: {
        name: 'P7 Admin',
        email: adminEmail,
        passwordHash: await bcrypt.hash(adminPass, 10),
        role: 'ADMIN',
        accountStatus: 'ACTIVE',
      },
    });
    created.userIds.push(admin.id);

    const adminLogin = await api('/auth/login', {
      method: 'POST',
      body: { email: adminEmail, password: adminPass },
    });
    adminToken = adminLogin.body.data.token;

    const regA = await api('/auth/register', {
      method: 'POST',
      body: {
        name: 'P7 Shopper A',
        email: `p7-a-${Date.now()}@test.shopsphere.local`,
        password: 'Password123!',
      },
    });
    userAToken = regA.body.data.token;
    userAId = regA.body.data.user.id;
    created.userIds.push(userAId);

    const regB = await api('/auth/register', {
      method: 'POST',
      body: {
        name: 'P7 Shopper B',
        email: `p7-b-${Date.now()}@test.shopsphere.local`,
        password: 'Password123!',
      },
    });
    userBToken = regB.body.data.token;
    userBId = regB.body.data.user.id;
    created.userIds.push(userBId);

    const addrA = await api('/addresses', {
      method: 'POST',
      token: userAToken,
      body: {
        fullName: 'Shopper A',
        phone: '+14155550111',
        addressLine: '101 Spear St',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        addressType: 'HOME',
        isDefault: true,
      },
    });
    userAAddrId = addrA.body.data.address.id;

    const addrB = await api('/addresses', {
      method: 'POST',
      token: userBToken,
      body: {
        fullName: 'Shopper B',
        phone: '+14155550222',
        addressLine: '202 Spear St',
        city: 'San Francisco',
        state: 'CA',
        postalCode: '94105',
        country: 'United States',
        addressType: 'WORK',
        isDefault: true,
      },
    });
    userBAddrId = addrB.body.data.address.id;

    const catRes = await api('/categories', {
      method: 'POST',
      token: adminToken,
      body: { name: 'P7 Objects', slug: `p7-objects-${Date.now()}` },
    });
    categoryId = catRes.body.data.category.id;
    created.categoryIds.push(categoryId);

    const p1 = await api('/products', {
      method: 'POST',
      token: adminToken,
      body: {
        sku: `P7-ONE-${Date.now()}`,
        name: 'P7 Limited Vase',
        description: 'Single-unit concurrency test product.',
        price: 100,
        categoryId,
        stockQuantity: 1,
        status: 'PUBLISHED',
      },
    });
    prodOneId = p1.body.data.product.id;
    created.productIds.push(prodOneId);

    const p2 = await api('/products', {
      method: 'POST',
      token: adminToken,
      body: {
        sku: `P7-TWO-${Date.now()}`,
        name: 'P7 Studio Lamp',
        description: 'Multi-unit rollback & cancellation product.',
        price: 80,
        categoryId,
        stockQuantity: 5,
        status: 'PUBLISHED',
      },
    });
    prodTwoId = p2.body.data.product.id;
    created.productIds.push(prodTwoId);
  });

  after(async () => {
    const allOrders = await prisma.order.findMany({
      where: { userId: { in: created.userIds } },
      select: { id: true },
    });
    const orderIds = [...new Set([...created.orderIds, ...allOrders.map((o) => o.id)])];
    if (orderIds.length > 0) {
      await prisma.order.deleteMany({ where: { id: { in: orderIds } } });
    }
    if (created.productIds.length > 0) {
      await prisma.inventoryMovement.deleteMany({
        where: { productId: { in: created.productIds } },
      });
      await prisma.product.deleteMany({ where: { id: { in: created.productIds } } });
    }
    if (created.categoryIds.length > 0) {
      await prisma.category.deleteMany({ where: { id: { in: created.categoryIds } } });
    }
    if (created.couponIds.length > 0) {
      await prisma.coupon.deleteMany({ where: { id: { in: created.couponIds } } });
    }
    if (created.userIds.length > 0) {
      await prisma.user.deleteMany({ where: { id: { in: created.userIds } } });
    }

    await prisma.$disconnect();
    await new Promise((resolve) => server.close(resolve));
  });

  it('Prevents empty cart checkout, invalid address, and invalid/expired coupons', async () => {
    const emptyRes = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(emptyRes.status, 400);

    // Add item to cart
    await api('/cart/items', {
      method: 'POST',
      token: userAToken,
      body: { productId: prodTwoId, quantity: 1 },
    });

    // Non-existent address UUID
    const missingAddr = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: {
        addressId: '00000000-0000-0000-0000-000000000000',
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    });
    assert.equal(missingAddr.status, 404);

    // Cross-user address
    const crossAddr = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: { addressId: userBAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(crossAddr.status, 403);

    // Expired coupon rolls back transaction and preserves stock
    const expiredCode = `P7EXP_${Date.now()}`;
    const expCoupon = await api('/coupons', {
      method: 'POST',
      token: adminToken,
      body: {
        code: expiredCode,
        discountType: 'FIXED',
        discountValue: 10,
        minOrderValue: 10,
        startDate: new Date(Date.now() - 86400000 * 2).toISOString(),
        expiryDate: new Date(Date.now() - 86400000).toISOString(),
        usageLimit: 10,
      },
    });
    created.couponIds.push(expCoupon.body.data.coupon.id);

    const expRes = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: {
        addressId: userAAddrId,
        couponCode: expiredCode,
        paymentMethod: 'CASH_ON_DELIVERY',
      },
    });
    assert.equal(expRes.status, 400);

    // Verify prodTwo stock remained untouched (5) after rollback!
    const prodTwoAfter = await api(`/products/${prodTwoId}`);
    assert.equal(prodTwoAfter.body.data.product.stockQuantity, 5);

    await api('/cart', { method: 'DELETE', token: userAToken });
  });

  it('Prevents concurrent overselling across two customers competing for last unit', async () => {
    await api('/cart/items', {
      method: 'POST',
      token: userAToken,
      body: { productId: prodOneId, quantity: 1 },
    });
    await api('/cart/items', {
      method: 'POST',
      token: userBToken,
      body: { productId: prodOneId, quantity: 1 },
    });

    const [resA, resB] = await Promise.all([
      api('/checkout', {
        method: 'POST',
        token: userAToken,
        body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
      }),
      api('/checkout', {
        method: 'POST',
        token: userBToken,
        body: { addressId: userBAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
      }),
    ]);

    const statuses = [resA.status, resB.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [201, 400]);

    const prodAfter = await api(`/products/${prodOneId}`);
    assert.equal(prodAfter.body.data.product.stockQuantity, 0);

    // Clear loser's cart
    await api('/cart', { method: 'DELETE', token: userAToken });
    await api('/cart', { method: 'DELETE', token: userBToken });
  });

  it('Prevents concurrent double-checkout by the same user on the same cart', async () => {
    await api('/cart/items', {
      method: 'POST',
      token: userAToken,
      body: { productId: prodTwoId, quantity: 2 },
    });

    const [r1, r2] = await Promise.all([
      api('/checkout', {
        method: 'POST',
        token: userAToken,
        body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
      }),
      api('/checkout', {
        method: 'POST',
        token: userAToken,
        body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
      }),
    ]);

    const statuses = [r1.status, r2.status].sort((a, b) => a - b);
    assert.deepEqual(statuses, [201, 400]);

    const winningOrder = r1.status === 201 ? r1.body.data.order : r2.body.data.order;
    created.orderIds.push(winningOrder.id);

    // Only 2 units deducted (5 -> 3), not 4
    const prodAfter = await api(`/products/${prodTwoId}`);
    assert.equal(prodAfter.body.data.product.stockQuantity, 3);
  });

  it('Rolls back entire multi-item transaction when a later cart item becomes insufficient', async () => {
    // Reset prodTwoId stock to 5 and give userB 2 units of prodTwo + 1 unit of prodOne (stock 1)
    await prisma.product.update({ where: { id: prodTwoId }, data: { stockQuantity: 5 } });
    await prisma.product.update({ where: { id: prodOneId }, data: { stockQuantity: 1 } });

    await api('/cart/items', {
      method: 'POST',
      token: userBToken,
      body: { productId: prodTwoId, quantity: 2 },
    });
    await api('/cart/items', {
      method: 'POST',
      token: userBToken,
      body: { productId: prodOneId, quantity: 1 },
    });

    // Simulate external stock depletion on prodOne right before checkout
    await prisma.product.update({ where: { id: prodOneId }, data: { stockQuantity: 0 } });

    const failRes = await api('/checkout', {
      method: 'POST',
      token: userBToken,
      body: { addressId: userBAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(failRes.status, 400);

    // Crucial: prodTwoId must STILL be 5 (no partial deduction persisted!)
    const prodTwoAfter = await api(`/products/${prodTwoId}`);
    assert.equal(prodTwoAfter.body.data.product.stockQuantity, 5);

    await api('/cart', { method: 'DELETE', token: userBToken });
  });

  it('Enforces COD payment collection lifecycle and idempotent cancellation restoration', async () => {
    await prisma.product.update({ where: { id: prodTwoId }, data: { stockQuantity: 5 } });
    await api('/cart/items', {
      method: 'POST',
      token: userAToken,
      body: { productId: prodTwoId, quantity: 2 },
    });

    const checkoutRes = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(checkoutRes.status, 201);
    const order = checkoutRes.body.data.order;
    created.orderIds.push(order.id);

    // COD starts PENDING (never falsely PAID)
    assert.equal(order.paymentStatus, 'PENDING');
    assert.equal(order.payment.paymentStatus, 'PENDING');
    assert.equal(order.payment.paidAt, null);

    // Concurrent double-cancel restores stock (3 -> 5) only ONCE
    const [c1, c2] = await Promise.all([
      api(`/orders/${order.id}/cancel`, { method: 'POST', token: userAToken }),
      api(`/orders/${order.id}/cancel`, { method: 'POST', token: userAToken }),
    ]);

    const cancelStatuses = [c1.status, c2.status].sort((a, b) => a - b);
    assert.equal(cancelStatuses[0], 200);
    assert.ok(cancelStatuses[1] === 400 || cancelStatuses[1] === 409);

    // Subsequent sequential cancel returns 400
    const c3 = await api(`/orders/${order.id}/cancel`, { method: 'POST', token: userAToken });
    assert.equal(c3.status, 400);

    const prodAfterCancel = await api(`/products/${prodTwoId}`);
    assert.equal(prodAfterCancel.body.data.product.stockQuantity, 5);

    // Admin cannot mark a cancelled COD order as PAID
    const payCancelled = await api(`/payments/order/${order.id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { paymentStatus: 'PAID' },
    });
    assert.equal(payCancelled.status, 400);

    // Place a second active order and verify admin marks COD payment PAID upon collection
    await api('/cart/items', {
      method: 'POST',
      token: userAToken,
      body: { productId: prodTwoId, quantity: 1 },
    });
    const order2Res = await api('/checkout', {
      method: 'POST',
      token: userAToken,
      body: { addressId: userAAddrId, paymentMethod: 'CASH_ON_DELIVERY' },
    });
    assert.equal(order2Res.status, 201);
    const order2 = order2Res.body.data.order;
    created.orderIds.push(order2.id);

    const deliverRes = await api(`/orders/${order2.id}/status`, {
      method: 'PATCH',
      token: adminToken,
      body: { orderStatus: 'DELIVERED' },
    });
    assert.equal(deliverRes.status, 200);

    const payOk = await api(`/payments/order/${order2.id}`, {
      method: 'PATCH',
      token: adminToken,
      body: { paymentStatus: 'PAID', transactionRef: 'COD-COLLECTED-01' },
    });
    assert.equal(payOk.status, 200);
    assert.equal(payOk.body.data.payment.paymentStatus, 'PAID');
    assert.ok(payOk.body.data.payment.paidAt);
  });
});
