import { z } from 'zod';

/**
 * Validation schemas for content generation
 */

export const contentGenerationSchema = z.object({
  productInfo: z
    .string()
    .min(5, 'Enfòmasyon pwodwi dwe gen omwen 5 karaktè')
    .max(500, 'Enfòmasyon twò long (max 500 karaktè)'),
  tone: z.enum(['casual', 'professional', 'funny', 'inspirational'], {
    errorMap: () => ({ message: 'Chwazi yon ton valid' }),
  }),
  platform: z.string().optional(),
  language: z.enum(['HT', 'EN', 'ES']).default('HT'),
  type: z.enum(['post', 'script', 'carousel', 'email', 'caption']).default('post'),
});

export const productResearchSchema = z.object({
  keywords: z
    .string()
    .min(2, 'Keywords dwe gen omwen 2 karaktè')
    .max(100, 'Keywords twò long'),
  platform: z.enum(['tiktok', 'amazon', 'google', 'all']).default('all'),
  category: z.string().optional(),
});

export const leadSchema = z.object({
  fullName: z
    .string()
    .min(2, 'Non dwe gen omwen 2 karaktè')
    .max(100, 'Non twò long'),
  email: z
    .string()
    .email('Email pa valid'),
  phone: z
    .string()
    .regex(/^\+?[0-9]{10,15}$/, 'Nimewo telefòn pa valid')
    .optional()
    .or(z.literal('')),
  source: z.string().min(1, 'Sous obligatwa'),
  notes: z.string().max(500, 'Nòt twò long').optional(),
});

export const teamInviteSchema = z.object({
  email: z
    .string()
    .email('Email pa valid'),
  role: z.enum(['admin', 'member'], {
    errorMap: () => ({ message: 'Wòl dwe admin oswa member' }),
  }),
});

// Type exports
export type ContentGenerationInput = z.infer<typeof contentGenerationSchema>;
export type ProductResearchInput = z.infer<typeof productResearchSchema>;
export type LeadInput = z.infer<typeof leadSchema>;
export type TeamInviteInput = z.infer<typeof teamInviteSchema>;

