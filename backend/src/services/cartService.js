import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export const FREE_SHIPPING_THRESHOLD = 150;
export const STANDARD_SHIPPING_FEE = 12;

export function calculateShipping(subtotal) {
  if (subtotal <= 0 || subtotal >= FREE_SHIPPING_THRESHOLD) {
    return 0;
  }
  return STANDARD_SHIPPING_FEE;
}

export function getEffectivePrice(product) {
  if (product.discountPrice !== null && product.discountPrice !== undefined) {
    return Number(product.discountPrice);
  }
  return Number(product.price);
}

async function ensureCart(userId, tx = prisma) {
  return tx.cart.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

function formatCartResponse(cart) {
  const items = (cart.items || []).map((entry) => {
    const unitPrice = getEffectivePrice(entry.product);
    const lineTotal = Number((unitPrice * entry.quantity).toFixed(2));
    return {
      id: entry.id,
      productId: entry.productId,
      quantity: entry.quantity,
      unitPrice,
      lineTotal,
      product: {
        id: entry.product.id,
        sku: entry.product.sku,
        name: entry.product.name,
        price: Number(entry.product.price),
        discountPrice:
          entry.product.discountPrice !== null
            ? Number(entry.product.discountPrice)
            : null,
        stockQuantity: entry.product.stockQuantity,
        status: entry.product.status,
        imageUrl: entry.product.images?.[0]?.imageUrl || null,
      },
    };
  });

  const subtotal = Number(
    items.reduce((sum, item) => sum + item.lineTotal, 0).toFixed(2)
  );
  const shippingCost = calculateShipping(subtotal);
  const total = Number((subtotal + shippingCost).toFixed(2));
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);

  return {
    id: cart.id,
    items,
    itemCount,
    subtotal,
    shippingCost,
    total,
  };
}

export async function getCart(userId) {
  await ensureCart(userId);
  const cart = await prisma.cart.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'asc' },
        include: {
          product: {
            include: { images: { orderBy: { displayOrder: 'asc' }, take: 1 } },
          },
        },
      },
    },
  });

  return formatCartResponse(cart);
}

export async function addCartItem(userId, { productId, quantity }) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== 'PUBLISHED') {
    throw new AppError('Product is not available for purchase.', 404);
  }
  if (product.stockQuantity < quantity) {
    throw new AppError(
      `Only ${product.stockQuantity} unit(s) available for ${product.name}.`,
      400
    );
  }

  const cart = await ensureCart(userId);
  const existingItem = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
  });

  const targetQty = (existingItem?.quantity || 0) + quantity;
  if (targetQty > product.stockQuantity) {
    throw new AppError(
      `Requested total quantity (${targetQty}) exceeds available stock (${product.stockQuantity}).`,
      400
    );
  }

  await prisma.cartItem.upsert({
    where: { cartId_productId: { cartId: cart.id, productId } },
    update: { quantity: targetQty },
    create: { cartId: cart.id, productId, quantity },
  });

  return getCart(userId);
}

export async function updateCartItemQuantity(userId, productId, quantity) {
  const cart = await ensureCart(userId);
  const existing = await prisma.cartItem.findUnique({
    where: { cartId_productId: { cartId: cart.id, productId } },
    include: { product: true },
  });

  if (!existing) {
    throw new AppError('Cart item not found.', 404);
  }
  if (existing.product.status !== 'PUBLISHED') {
    throw new AppError('Product is no longer available.', 400);
  }
  if (quantity > existing.product.stockQuantity) {
    throw new AppError(
      `Only ${existing.product.stockQuantity} unit(s) available for ${existing.product.name}.`,
      400
    );
  }

  await prisma.cartItem.update({
    where: { id: existing.id },
    data: { quantity },
  });

  return getCart(userId);
}

export async function removeCartItem(userId, productId) {
  const cart = await ensureCart(userId);
  const deleted = await prisma.cartItem.deleteMany({
    where: { cartId: cart.id, productId },
  });

  if (deleted.count === 0) {
    throw new AppError('Cart item not found.', 404);
  }

  return getCart(userId);
}

export async function clearCart(userId) {
  const cart = await ensureCart(userId);
  await prisma.cartItem.deleteMany({ where: { cartId: cart.id } });
  return getCart(userId);
}
