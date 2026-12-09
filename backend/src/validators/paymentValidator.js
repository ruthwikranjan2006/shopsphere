import { z } from 'zod';

export const paymentOrderParamSchema = {
  params: z.object({
    orderId: z.string().uuid('Invalid order ID.'),
  }),
};

export const updatePaymentStatusSchema = {
  params: z.object({
    orderId: z.string().uuid('Invalid order ID.'),
  }),
  body: z.object({
    paymentStatus: z.enum(['PENDING', 'PAID', 'FAILED', 'REFUNDED']),
    transactionRef: z.string().trim().max(120).optional(),
  }),
};
