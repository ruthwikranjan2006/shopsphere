import { z } from 'zod';

export const addCartItemSchema = {
  body: z.object({
    productId: z.string().uuid('Valid productId is required.'),
    quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(99).default(1),
  }),
};

export const updateCartItemSchema = {
  params: z.object({
    productId: z.string().uuid('Valid productId is required.'),
  }),
  body: z.object({
    quantity: z.coerce.number().int().min(1, 'Quantity must be at least 1.').max(99),
  }),
};

export const cartProductParamSchema = {
  params: z.object({
    productId: z.string().uuid('Valid productId is required.'),
  }),
};
