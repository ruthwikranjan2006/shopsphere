import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export async function listApprovedProductReviews(productId) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== 'PUBLISHED') {
    throw new AppError('Product not found.', 404);
  }

  const reviews = await prisma.review.findMany({
    where: { productId, status: 'APPROVED' },
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { id: true, name: true } } },
  });

  return reviews.map((r) => ({
    id: r.id,
    rating: r.rating,
    comment: r.comment,
    customerName: r.user.name,
    createdAt: r.createdAt,
  }));
}

export async function submitReview(userId, { productId, rating, comment }) {
  const product = await prisma.product.findUnique({ where: { id: productId } });
  if (!product || product.status !== 'PUBLISHED') {
    throw new AppError('Product not found.', 404);
  }

  const eligiblePurchase = await prisma.orderItem.findFirst({
    where: {
      productId,
      order: {
        userId,
        orderStatus: { not: 'CANCELLED' },
      },
    },
  });

  if (!eligiblePurchase) {
    throw new AppError('You can only review products you have ordered.', 403);
  }

  return prisma.review.create({
    data: {
      userId,
      productId,
      rating,
      comment,
      status: 'PENDING',
    },
  });
}

export async function listReviewsAdmin(status) {
  const reviews = await prisma.review.findMany({
    where: status ? { status } : {},
    orderBy: { createdAt: 'desc' },
    include: {
      user: { select: { id: true, name: true, email: true } },
      product: { select: { id: true, sku: true, name: true } },
    },
  });

  return reviews;
}

export async function moderateReviewAdmin(reviewId, status) {
  const existing = await prisma.review.findUnique({ where: { id: reviewId } });
  if (!existing) {
    throw new AppError('Review not found.', 404);
  }

  return prisma.review.update({
    where: { id: reviewId },
    data: { status },
  });
}
