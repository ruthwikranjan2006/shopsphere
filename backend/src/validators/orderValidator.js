import { z } from 'zod';

export const orderIdParamSchema = {
  params: z.object({
    id: z.string().trim().min(1, 'Order ID or order number is required.'),
  }),
};

export const listOrdersSchema = {
  query: z.object({
    q: z.string().trim().optional(),
    status: z
      .enum(['PENDING', 'CONFIRMED', 'PROCESSING', 'SHIPPED', 'DELIVERED', 'CANCELLED'])
      .optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
};

export const updateOrderStatusSchema = {
  params: z.object({
    id: z.string().uuid('Invalid order ID.'),
  }),
  body: z.object({
    orderStatus: z.enum([
      'PENDING',
      'CONFIRMED',
      'PROCESSING',
      'SHIPPED',
      'DELIVERED',
      'CANCELLED',
    ]),
  }),
};
