/**
 * Rate Limiting with Upstash
 * Protect API endpoints from abuse
 */

import { Ratelimit } from '@upstash/ratelimit';
import { Redis } from '@upstash/redis';

// Create Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL || '',
  token: process.env.UPSTASH_REDIS_TOKEN || '',
});

// Different rate limiters for different use cases
export const rateLimiters = {
  // AI generation (expensive)
  ai: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(10, '1 m'), // 10 requests per minute
    analytics: true,
    prefix: 'ratelimit:ai',
  }),

  // Content generation (moderate)
  content: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(20, '1 m'), // 20 per minute
    analytics: true,
    prefix: 'ratelimit:content',
  }),

  // Product research (moderate)
  research: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(15, '1 m'), // 15 per minute
    analytics: true,
    prefix: 'ratelimit:research',
  }),

  // Publishing (strict)
  publish: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '1 m'), // 5 per minute
    analytics: true,
    prefix: 'ratelimit:publish',
  }),

  // General API (lenient)
  api: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(100, '1 m'), // 100 per minute
    analytics: true,
    prefix: 'ratelimit:api',
  }),

  // Authentication (strict)
  auth: new Ratelimit({
    redis,
    limiter: Ratelimit.slidingWindow(5, '15 m'), // 5 per 15 minutes
    analytics: true,
    prefix: 'ratelimit:auth',
  }),
};

// Helper to check rate limit
export async function checkRateLimit(
  type: keyof typeof rateLimiters,
  identifier: string
): Promise<{
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}> {
  try {
    const limiter = rateLimiters[type];
    const { success, limit, remaining, reset } = await limiter.limit(
      identifier
    );

    return {
      success,
      limit,
      remaining,
      reset,
    };
  } catch (error) {
    console.error('Rate limit check failed:', error);
    // On error, allow request (fail open)
    return {
      success: true,
      limit: 0,
      remaining: 0,
      reset: 0,
    };
  }
}

// Middleware helper for API routes
export async function rateLimit(
  request: Request,
  type: keyof typeof rateLimiters = 'api'
): Promise<Response | null> {
  // Get identifier (IP or user ID)
  const ip = request.headers.get('x-forwarded-for') || 'anonymous';
  const identifier = ip.split(',')[0].trim();

  const { success, limit, remaining, reset } = await checkRateLimit(
    type,
    identifier
  );

  if (!success) {
    return new Response(
      JSON.stringify({
        error: 'Rate limit exceeded',
        limit,
        remaining,
        reset,
      }),
      {
        status: 429,
        headers: {
          'Content-Type': 'application/json',
          'X-RateLimit-Limit': limit.toString(),
          'X-RateLimit-Remaining': remaining.toString(),
          'X-RateLimit-Reset': reset.toString(),
        },
      }
    );
  }

  return null;
}

// Decorator for API routes
export function withRateLimit(
  handler: (request: Request) => Promise<Response>,
  type: keyof typeof rateLimiters = 'api'
) {
  return async (request: Request): Promise<Response> => {
    // Check rate limit
    const rateLimitResponse = await rateLimit(request, type);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }

    // Continue with original handler
    return handler(request);
  };
}

