import { z } from 'zod';

export const checkoutPreviewSchema = {
  body: z.object({
    couponCode: z.string().trim().optional().nullable(),
  }),
};

export const placeOrderSchema = {
  body: z.object({
    addressId: z.string().uuid('Valid delivery addressId is required.'),
    couponCode: z.string().trim().optional().nullable(),
    paymentMethod: z.enum(['CASH_ON_DELIVERY']).default('CASH_ON_DELIVERY'),
  }),
};
