import { z } from 'zod';

export const loginSchema = z.object({
  identifier: z.string().trim().min(2, 'Username or email is required'),
  password: z.string().min(6, 'Password is required')
});

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(6, 'Current password is required'),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters')
    .max(128, 'Password is too long')
});

export const updateAccountSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email('Valid email required')
});
