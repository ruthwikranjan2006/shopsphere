import { z } from 'zod';

export const inventoryListSchema = {
  query: z.object({
    lowStock: z.enum(['true', 'false']).optional(),
    threshold: z.string().optional(),
    q: z.string().trim().optional(),
  }),
};

export const adjustInventorySchema = {
  params: z.object({
    productId: z.string().uuid('Invalid product ID.'),
  }),
  body: z.object({
    quantityChange: z.coerce
      .number()
      .int()
      .refine((v) => v !== 0, 'Quantity change must be non-zero.'),
    movementType: z.enum(['RESTOCK', 'ADJUSTMENT']).default('ADJUSTMENT'),
    reason: z.string().trim().min(3, 'Reason is required.').max(255),
  }),
};
