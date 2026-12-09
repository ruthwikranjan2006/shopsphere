import prisma from '../config/database.js';
import AppError from '../utils/appError.js';

export function computeCouponDiscount(coupon, subtotal) {
  if (coupon.discountType === 'PERCENTAGE') {
    const raw = (subtotal * Number(coupon.discountValue)) / 100;
    return Number(Math.min(subtotal, raw).toFixed(2));
  }
  return Number(Math.min(subtotal, Number(coupon.discountValue)).toFixed(2));
}

export async function validateCouponForSubtotal(code, subtotal, tx = prisma) {
  const normalized = code.trim().toUpperCase();
  const coupon = await tx.coupon.findUnique({ where: { code: normalized } });

  if (!coupon) {
    throw new AppError('Coupon code is invalid.', 400);
  }
  if (!coupon.isActive) {
    throw new AppError('This coupon is currently inactive.', 400);
  }

  const now = new Date();
  if (now < coupon.startDate) {
    throw new AppError('This coupon is not active yet.', 400);
  }
  if (now > coupon.expiryDate) {
    throw new AppError('This coupon has expired.', 400);
  }
  if (coupon.usedCount >= coupon.usageLimit) {
    throw new AppError('This coupon has reached its usage limit.', 400);
  }
  if (subtotal < Number(coupon.minOrderValue)) {
    throw new AppError(
      `Minimum order value of $${Number(coupon.minOrderValue).toFixed(2)} is required for this coupon.`,
      400
    );
  }

  const discountAmount = computeCouponDiscount(coupon, subtotal);
  return { coupon, discountAmount };
}

export async function listCouponsAdmin() {
  const rows = await prisma.coupon.findMany({ orderBy: { createdAt: 'desc' } });
  return rows.map((c) => ({
    ...c,
    discountValue: Number(c.discountValue),
    minOrderValue: Number(c.minOrderValue),
  }));
}

export async function createCouponAdmin(payload) {
  const coupon = await prisma.coupon.create({
    data: {
      code: payload.code.toUpperCase(),
      discountType: payload.discountType,
      discountValue: payload.discountValue,
      minOrderValue: payload.minOrderValue,
      startDate: payload.startDate,
      expiryDate: payload.expiryDate,
      usageLimit: payload.usageLimit,
      isActive: payload.isActive,
    },
  });

  return {
    ...coupon,
    discountValue: Number(coupon.discountValue),
    minOrderValue: Number(coupon.minOrderValue),
  };
}

export async function updateCouponAdmin(couponId, payload) {
  const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!existing) {
    throw new AppError('Coupon not found.', 404);
  }

  const nextStart = payload.startDate || existing.startDate;
  const nextExpiry = payload.expiryDate || existing.expiryDate;
  if (nextExpiry <= nextStart) {
    throw new AppError('Expiry date must be after start date.', 400);
  }

  const updated = await prisma.coupon.update({
    where: { id: couponId },
    data: payload,
  });

  return {
    ...updated,
    discountValue: Number(updated.discountValue),
    minOrderValue: Number(updated.minOrderValue),
  };
}

export async function deleteCouponAdmin(couponId) {
  const existing = await prisma.coupon.findUnique({ where: { id: couponId } });
  if (!existing) {
    throw new AppError('Coupon not found.', 404);
  }
  await prisma.coupon.delete({ where: { id: couponId } });
}
