/**
 * AI Configuration
 * Centralized configuration for all AI providers
 */

export const AI_CONFIG = {
  openai: {
    apiKey: process.env.OPENAI_API_KEY || '',
    model: 'gpt-4-turbo-preview',
    embeddingModel: 'text-embedding-3-small',
    maxTokens: 4000,
    temperature: 0.7,
  },
  anthropic: {
    apiKey: process.env.ANTHROPIC_API_KEY || '',
    model: 'claude-3-sonnet-20240229',
    maxTokens: 4000,
  },
  rateLimit: {
    maxRequests: 10,
    windowMs: 60000, // 1 minute
  },
} as const;

export type AIProvider = 'openai' | 'anthropic';

export interface AIResponse {
  content: string;
  tokensUsed: number;
  provider: AIProvider;
  model: string;
  timestamp: Date;
}

export interface ContentGenerationParams {
  theme: string;
  platform: string;
  language: 'HT' | 'EN' | 'ES';
  targetAudience?: string;
  tone?: 'professional' | 'casual' | 'friendly' | 'urgent';
  callToAction?: string;
  maxLength?: number;
}

export interface ProductScanParams {
  platform: 'tiktok' | 'amazon' | 'google_trends';
  keywords?: string[];
  category?: string;
  language?: 'HT' | 'EN' | 'ES';
  limit?: number;
}

export interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  url: string;
  platform: string;
  score: number;
  trending: boolean;
  metadata: Record<string, any>;
}

