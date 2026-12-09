import { z } from 'zod';

export const updateProfileSchema = {
  body: z
    .object({
      name: z.string().trim().min(2).max(120).optional(),
      email: z.string().trim().email().toLowerCase().optional(),
    })
    .strict('Only name and email may be updated here.'),
};

export const changePasswordSchema = {
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required.'),
    newPassword: z.string().min(8, 'New password must be at least 8 characters.').max(128),
  }),
};

export const adminListUsersSchema = {
  query: z.object({
    q: z.string().trim().optional(),
    status: z.enum(['ACTIVE', 'SUSPENDED']).optional(),
    page: z.string().optional(),
    limit: z.string().optional(),
  }),
};

export const userIdParamSchema = {
  params: z.object({
    id: z.string().uuid('Invalid user ID.'),
  }),
};

export const adminUpdateUserStatusSchema = {
  params: z.object({
    id: z.string().uuid('Invalid user ID.'),
  }),
  body: z.object({
    accountStatus: z.enum(['ACTIVE', 'SUSPENDED']),
  }),
};
