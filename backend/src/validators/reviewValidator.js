import { z } from 'zod';

export const createReviewSchema = {
  body: z.object({
    productId: z.string().uuid('Valid productId is required.'),
    rating: z.coerce.number().int().min(1).max(5),
    comment: z.string().trim().min(5, 'Review must be at least 5 characters.').max(2000),
  }),
};

export const reviewProductParamSchema = {
  params: z.object({
    productId: z.string().uuid('Invalid product ID.'),
  }),
};

export const moderateReviewSchema = {
  params: z.object({
    id: z.string().uuid('Invalid review ID.'),
  }),
  body: z.object({
    status: z.enum(['PENDING', 'APPROVED', 'HIDDEN']),
  }),
};
