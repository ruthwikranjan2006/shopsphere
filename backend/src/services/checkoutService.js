import crypto from 'node:crypto';
import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { calculateShipping, getCart, getEffectivePrice } from './cartService.js';
import { validateCouponForSubtotal } from './couponService.js';

const LOW_STOCK_THRESHOLD = 5;

function generateOrderNumber() {
  const stamp = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const suffix = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `SS-${stamp}-${suffix}`;
}

export async function previewCheckout(userId, { couponCode } = {}) {
  const cart = await getCart(userId);
  if (cart.items.length === 0) {
    throw new AppError('Your cart is empty.', 400);
  }

  let discount = 0;
  let appliedCoupon = null;

  if (couponCode && couponCode.trim()) {
    const validated = await validateCouponForSubtotal(couponCode, cart.subtotal);
    discount = validated.discountAmount;
    appliedCoupon = {
      id: validated.coupon.id,
      code: validated.coupon.code,
      discountType: validated.coupon.discountType,
      discountValue: Number(validated.coupon.discountValue),
    };
  }

  const shippingCost = calculateShipping(cart.subtotal);
  const total = Number(Math.max(0, cart.subtotal - discount + shippingCost).toFixed(2));

  return {
    items: cart.items,
    subtotal: cart.subtotal,
    discount,
    shippingCost,
    total,
    appliedCoupon,
  };
}

export async function placeOrder(userId, { addressId, couponCode, paymentMethod }) {
  return prisma.$transaction(async (tx) => {
    // 1. Validate delivery address ownership
    const address = await tx.address.findUnique({ where: { id: addressId } });
    if (!address) {
      throw new AppError('Delivery address not found.', 404);
    }
    if (address.userId !== userId) {
      throw new AppError('You do not have permission to use this delivery address.', 403);
    }

    // 2. Lock customer cart row to serialize concurrent double-checkout attempts for the same user
    const existingCart = await tx.cart.findUnique({
      where: { userId },
      select: { id: true },
    });

    if (!existingCart) {
      throw new AppError('Cannot place an order with an empty cart.', 400);
    }

    await tx.$executeRaw`SELECT id FROM "carts" WHERE id = ${existingCart.id}::uuid FOR UPDATE`;

    const cart = await tx.cart.findUnique({
      where: { id: existingCart.id },
      include: {
        items: {
          orderBy: { createdAt: 'asc' },
          include: { product: true },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new AppError('Cannot place an order with an empty cart.', 400);
    }

    // 3. Validate stock and atomically deduct inventory to prevent concurrent overselling
    const adminUsers = await tx.user.findMany({
      where: { role: 'ADMIN', accountStatus: 'ACTIVE' },
      select: { id: true },
    });

    const orderItemsData = [];
    let subtotal = 0;

    for (const cartItem of cart.items) {
      const product = await tx.product.findUnique({ where: { id: cartItem.productId } });
      if (!product || product.status !== 'PUBLISHED') {
        throw new AppError(
          `Product "${cartItem.product?.name || cartItem.productId}" is no longer available.`,
          400
        );
      }

      const decremented = await tx.product.updateMany({
        where: {
          id: product.id,
          status: 'PUBLISHED',
          stockQuantity: { gte: cartItem.quantity },
        },
        data: {
          stockQuantity: { decrement: cartItem.quantity },
        },
      });

      if (decremented.count !== 1) {
        throw new AppError(
          `Insufficient stock for "${product.name}". Available: ${product.stockQuantity}, requested: ${cartItem.quantity}.`,
          400
        );
      }

      const updatedProduct = await tx.product.findUnique({ where: { id: product.id } });
      const unitPrice = getEffectivePrice(product);
      const lineTotal = Number((unitPrice * cartItem.quantity).toFixed(2));
      subtotal = Number((subtotal + lineTotal).toFixed(2));

      orderItemsData.push({
        productId: product.id,
        productName: product.name,
        sku: product.sku,
        unitPrice,
        quantity: cartItem.quantity,
        lineTotal,
        previousQuantity: product.stockQuantity,
        newQuantity: updatedProduct.stockQuantity,
      });
    }

    // 4. Validate and atomically consume coupon if provided
    let couponId = null;
    let couponCodeSnapshot = null;
    let discount = 0;

    if (couponCode && couponCode.trim()) {
      const { coupon, discountAmount } = await validateCouponForSubtotal(
        couponCode,
        subtotal,
        tx
      );
      const couponClaimed = await tx.coupon.updateMany({
        where: {
          id: coupon.id,
          isActive: true,
          usedCount: { lt: coupon.usageLimit },
        },
        data: {
          usedCount: { increment: 1 },
        },
      });

      if (couponClaimed.count !== 1) {
        throw new AppError('This coupon has reached its usage limit.', 400);
      }

      couponId = coupon.id;
      couponCodeSnapshot = coupon.code;
      discount = discountAmount;
    }

    const shippingCost = calculateShipping(subtotal);
    const total = Number(Math.max(0, subtotal - discount + shippingCost).toFixed(2));
    const orderNumber = generateOrderNumber();

    // 5. Create Order + OrderItems + Payment
    const order = await tx.order.create({
      data: {
        userId,
        couponId,
        couponCodeSnapshot,
        orderNumber,
        shippingFullName: address.fullName,
        shippingPhone: address.phone,
        shippingAddressLine: address.addressLine,
        shippingCity: address.city,
        shippingState: address.state,
        shippingPostalCode: address.postalCode,
        shippingCountry: address.country,
        shippingAddressType: address.addressType,
        subtotal,
        discount,
        shippingCost,
        total,
        orderStatus: 'PENDING',
        paymentStatus: 'PENDING',
        items: {
          create: orderItemsData.map((oi) => ({
            productId: oi.productId,
            productName: oi.productName,
            sku: oi.sku,
            unitPrice: oi.unitPrice,
            quantity: oi.quantity,
            lineTotal: oi.lineTotal,
          })),
        },
        payment: {
          create: {
            paymentMethod: paymentMethod || 'CASH_ON_DELIVERY',
            paymentStatus: 'PENDING',
            transactionRef: `COD-${orderNumber}`,
          },
        },
      },
      include: {
        items: true,
        payment: true,
      },
    });

    // 6. Record inventory movements & low-stock / new-order notifications
    for (const oi of orderItemsData) {
      await tx.inventoryMovement.create({
        data: {
          productId: oi.productId,
          movementType: 'SALE',
          quantityChange: -oi.quantity,
          previousQuantity: oi.previousQuantity,
          newQuantity: oi.newQuantity,
          reason: `Order ${orderNumber}`,
        },
      });

      if (adminUsers.length > 0 && oi.newQuantity <= LOW_STOCK_THRESHOLD) {
        const type = oi.newQuantity === 0 ? 'OUT_OF_STOCK' : 'LOW_STOCK';
        const msg =
          oi.newQuantity === 0
            ? `${oi.productName} (${oi.sku}) is now out of stock.`
            : `${oi.productName} (${oi.sku}) is low on stock (${oi.newQuantity} remaining).`;

        await tx.notification.createMany({
          data: adminUsers.map((admin) => ({
            userId: admin.id,
            type,
            message: msg,
          })),
        });
      }
    }

    if (adminUsers.length > 0) {
      await tx.notification.createMany({
        data: adminUsers.map((admin) => ({
          userId: admin.id,
          type: 'NEW_ORDER',
          message: `New COD order ${orderNumber} placed for $${total.toFixed(2)}.`,
        })),
      });
    }

    // 7. Clear cart after successful transaction
    await tx.cartItem.deleteMany({ where: { cartId: cart.id } });

    return {
      ...order,
      subtotal: Number(order.subtotal),
      discount: Number(order.discount),
      shippingCost: Number(order.shippingCost),
      total: Number(order.total),
      items: order.items.map((item) => ({
        ...item,
        unitPrice: Number(item.unitPrice),
        lineTotal: Number(item.lineTotal),
      })),
    };
  });
}
