import prisma from '../config/database.js';
import AppError from '../utils/appError.js';
import { addCartItem } from './cartService.js';

async function ensureWishlist(userId) {
  return prisma.wishlist.upsert({
    where: { userId },
    update: {},
    create: { userId },
  });
}

export async function getWishlist(userId) {
  await ensureWishlist(userId);
  const wishlist = await prisma.wishlist.findUnique({
    where: { userId },
    include: {
      items: {
        orderBy: { createdAt: 'desc' },
        include: {
          product: {
            include: {
              category: { select: { id: true, name: true, slug: true } },
              images: { orderBy: { displayOrder: 'asc' }, take: 1 },
            },
          },
        },
      },
    },
  });

  return {
    id: wishlist.id,
    items: wishlist.items.map((entry) => ({
      id: entry.id,
      productId: entry.productId,
      createdAt: entry.createdAt,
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
        category: entry.product.category,
        imageUrl: entry.product.images?.[0]?.imageUrl || null,
      },
    })),
  };
}

export async function addWishlistItem(userId, productId) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== 'PUBLISHED') {
    throw new AppError('Product not found.', 404);
  }

  const wishlist = await ensureWishlist(userId);
  await prisma.wishlistItem.upsert({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
    update: {},
    create: { wishlistId: wishlist.id, productId },
  });

  return getWishlist(userId);
}

export async function removeWishlistItem(userId, productId) {
  const wishlist = await ensureWishlist(userId);
  const deleted = await prisma.wishlistItem.deleteMany({
    where: { wishlistId: wishlist.id, productId },
  });

  if (deleted.count === 0) {
    throw new AppError('Wishlist item not found.', 404);
  }

  return getWishlist(userId);
}

export async function moveWishlistItemToCart(userId, productId) {
  const wishlist = await ensureWishlist(userId);
  const existing = await prisma.wishlistItem.findUnique({
    where: { wishlistId_productId: { wishlistId: wishlist.id, productId } },
  });

  if (!existing) {
    throw new AppError('Item is not in your wishlist.', 404);
  }

  const cart = await addCartItem(userId, { productId, quantity: 1 });
  await prisma.wishlistItem.delete({ where: { id: existing.id } });
  const updatedWishlist = await getWishlist(userId);

  return { cart, wishlist: updatedWishlist };
}
