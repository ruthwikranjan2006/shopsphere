import { z } from 'zod';

export const wishlistBodySchema = {
  body: z.object({
    productId: z.string().uuid('Valid productId is required.'),
  }),
};

export const wishlistParamSchema = {
  params: z.object({
    productId: z.string().uuid('Valid productId is required.'),
  }),
};
