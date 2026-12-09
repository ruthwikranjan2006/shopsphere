import { z } from 'zod';

const addressBody = z.object({
  fullName: z.string().trim().min(2).max(120),
  phone: z.string().trim().min(6).max(30),
  addressLine: z.string().trim().min(4).max(255),
  city: z.string().trim().min(2).max(100),
  state: z.string().trim().min(1).max(100),
  postalCode: z.string().trim().min(2).max(20),
  country: z.string().trim().min(2).max(100),
  addressType: z.enum(['HOME', 'WORK', 'OTHER']).default('HOME'),
  isDefault: z.boolean().optional().default(false),
});

export const createAddressSchema = {
  body: addressBody,
};

export const updateAddressSchema = {
  params: z.object({
    id: z.string().uuid('Invalid address ID.'),
  }),
  body: addressBody.partial(),
};

export const addressIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid address ID.'),
  }),
};
