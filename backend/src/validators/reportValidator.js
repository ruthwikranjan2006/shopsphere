import { z } from 'zod';

export const notificationIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid notification ID.'),
  }),
};

export const reportDateQuerySchema = {
  query: z.object({
    startDate: z.string().optional(),
    endDate: z.string().optional(),
    threshold: z.string().optional(),
    report: z.enum(['sales', 'products', 'low-stock']).optional(),
  }),
};
