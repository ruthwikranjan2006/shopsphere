import { z } from 'zod';

const SAFE_IMAGE_URL_REGEX = /^(\/[a-zA-Z0-9._~:/?#[\]@!$&'()*+,;=-]+|https?:\/\/.+)$/;

const imageItem = z.object({
  imageUrl: z
    .string()
    .trim()
    .min(1)
    .max(500)
    .regex(SAFE_IMAGE_URL_REGEX, 'Image URL must be a relative / path or http(s) URL.'),
  displayOrder: z.number().int().min(0).default(0),
  altText: z.string().trim().max(255).optional().default(''),
});

export const listProductsSchema = {
  query: z.object({
    q: z.string().trim().optional(),
    category: z.string().trim().optional(),
    minPrice: z.string().optional(),
    maxPrice: z.string().optional(),
    inStock: z.enum(['true', 'false']).optional(),
    featured: z.enum(['true', 'false']).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    sort: z.enum(['featured', 'newest', 'price-asc', 'price-desc', 'rating']).optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
};

export const productIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid product ID.'),
  }),
};

export const createProductSchema = {
  body: z
    .object({
      sku: z.string().trim().min(2).max(64),
      name: z.string().trim().min(2).max(180),
      description: z.string().trim().min(5),
      price: z.coerce.number().positive('Price must be greater than 0.'),
      discountPrice: z.coerce.number().positive().nullable().optional(),
      categoryId: z.string().uuid('Valid categoryId is required.'),
      stockQuantity: z.coerce.number().int().min(0, 'Stock cannot be negative.').default(0),
      status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).default('DRAFT'),
      isFeatured: z.boolean().optional().default(false),
      images: z.array(imageItem).optional().default([]),
    })
    .refine(
      (data) =>
        data.discountPrice === null ||
        data.discountPrice === undefined ||
        data.discountPrice < data.price,
      {
        message: 'Discount price must be lower than regular price.',
        path: ['discountPrice'],
      }
    ),
};

export const updateProductSchema = {
  params: z.object({
    id: z.string().uuid('Invalid product ID.'),
  }),
  body: z.object({
    sku: z.string().trim().min(2).max(64).optional(),
    name: z.string().trim().min(2).max(180).optional(),
    description: z.string().trim().min(5).optional(),
    price: z.coerce.number().positive().optional(),
    discountPrice: z.coerce.number().positive().nullable().optional(),
    categoryId: z.string().uuid().optional(),
    stockQuantity: z.coerce.number().int().min(0).optional(),
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']).optional(),
    isFeatured: z.boolean().optional(),
    images: z.array(imageItem).optional(),
  }),
};

export const updateProductStatusSchema = {
  params: z.object({
    id: z.string().uuid('Invalid product ID.'),
  }),
  body: z.object({
    status: z.enum(['DRAFT', 'PUBLISHED', 'ARCHIVED']),
  }),
};
