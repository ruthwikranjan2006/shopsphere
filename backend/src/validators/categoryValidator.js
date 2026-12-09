import { z } from 'zod';

export const createCategorySchema = {
  body: z.object({
    name: z.string().trim().min(2).max(120),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only.')
      .optional(),
    description: z.string().trim().max(1000).optional().nullable(),
  }),
};

export const updateCategorySchema = {
  params: z.object({
    id: z.string().uuid('Invalid category ID.'),
  }),
  body: z.object({
    name: z.string().trim().min(2).max(120).optional(),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(/^[a-z0-9-]+$/, 'Slug must contain lowercase letters, numbers, and hyphens only.')
      .optional(),
    description: z.string().trim().max(1000).optional().nullable(),
  }),
};

export const categoryIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid category ID.'),
  }),
};
