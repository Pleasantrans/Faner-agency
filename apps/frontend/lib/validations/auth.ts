import { z } from 'zod';

/**
 * Validation schemas for authentication
 */

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email obligatwa')
    .email('Email pa valid'),
  password: z
    .string()
    .min(8, 'Password dwe gen omwen 8 karaktè')
    .max(100, 'Password twò long'),
});

export const registerSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Non dwe gen omwen 2 karaktè')
    .max(100, 'Non twò long'),
  email: z
    .string()
    .min(1, 'Email obligatwa')
    .email('Email pa valid'),
  password: z
    .string()
    .min(8, 'Password dwe gen omwen 8 karaktè')
    .max(100, 'Password twò long')
    .regex(/[A-Z]/, 'Password dwe gen omwen yon lèt majiskil')
    .regex(/[a-z]/, 'Password dwe gen omwen yon lèt miniskil')
    .regex(/[0-9]/, 'Password dwe gen omwen yon chif'),
  confirmPassword: z.string(),
  workspaceName: z
    .string()
    .min(2, 'Non workspace dwe gen omwen 2 karaktè')
    .max(100, 'Non workspace twò long'),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password yo pa match',
  path: ['confirmPassword'],
});

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email obligatwa')
    .email('Email pa valid'),
});

export const resetPasswordSchema = z.object({
  password: z
    .string()
    .min(8, 'Password dwe gen omwen 8 karaktè')
    .max(100, 'Password twò long')
    .regex(/[A-Z]/, 'Password dwe gen omwen yon lèt majiskil')
    .regex(/[a-z]/, 'Password dwe gen omwen yon lèt miniskil')
    .regex(/[0-9]/, 'Password dwe gen omwen yon chif'),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: 'Password yo pa match',
  path: ['confirmPassword'],
});

export const profileSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Non dwe gen omwen 2 karaktè')
    .max(100, 'Non twò long'),
  email: z
    .string()
    .email('Email pa valid'),
});

export const changePasswordSchema = z.object({
  currentPassword: z
    .string()
    .min(1, 'Password aktyèl obligatwa'),
  newPassword: z
    .string()
    .min(8, 'Nouvo password dwe gen omwen 8 karaktè')
    .max(100, 'Password twò long')
    .regex(/[A-Z]/, 'Password dwe gen omwen yon lèt majiskil')
    .regex(/[a-z]/, 'Password dwe gen omwen yon lèt miniskil')
    .regex(/[0-9]/, 'Password dwe gen omwen yon chif'),
  confirmPassword: z.string(),
}).refine((data) => data.newPassword === data.confirmPassword, {
  message: 'Nouvo password yo pa match',
  path: ['confirmPassword'],
});

// Type exports
export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
export type ForgotPasswordInput = z.infer<typeof forgotPasswordSchema>;
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>;
export type ProfileInput = z.infer<typeof profileSchema>;
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

