import { z } from 'zod';

export const validateCouponSchema = {
  body: z.object({
    code: z.string().trim().min(2).max(64),
    subtotal: z.coerce.number().min(0).optional(),
  }),
};

export const createCouponSchema = {
  body: z
    .object({
      code: z.string().trim().min(2).max(64).toUpperCase(),
      discountType: z.enum(['PERCENTAGE', 'FIXED']),
      discountValue: z.coerce.number().positive('Discount value must be positive.'),
      minOrderValue: z.coerce.number().min(0).default(0),
      startDate: z.coerce.date(),
      expiryDate: z.coerce.date(),
      usageLimit: z.coerce.number().int().min(1),
      isActive: z.boolean().optional().default(true),
    })
    .refine((data) => data.expiryDate > data.startDate, {
      message: 'Expiry date must be after start date.',
      path: ['expiryDate'],
    })
    .refine(
      (data) => data.discountType !== 'PERCENTAGE' || data.discountValue <= 100,
      {
        message: 'Percentage discount cannot exceed 100%.',
        path: ['discountValue'],
      }
    ),
};

export const updateCouponSchema = {
  params: z.object({
    id: z.string().uuid('Invalid coupon ID.'),
  }),
  body: z.object({
    discountType: z.enum(['PERCENTAGE', 'FIXED']).optional(),
    discountValue: z.coerce.number().positive().optional(),
    minOrderValue: z.coerce.number().min(0).optional(),
    startDate: z.coerce.date().optional(),
    expiryDate: z.coerce.date().optional(),
    usageLimit: z.coerce.number().int().min(1).optional(),
    isActive: z.boolean().optional(),
  }),
};

export const couponIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid coupon ID.'),
  }),
};
