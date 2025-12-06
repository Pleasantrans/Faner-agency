/**
 * Redis Caching Layer
 * Cache expensive operations
 */

import { Redis } from '@upstash/redis';

// Create Redis client
const redis = new Redis({
  url: process.env.UPSTASH_REDIS_URL || '',
  token: process.env.UPSTASH_REDIS_TOKEN || '',
});

// Default TTL (1 hour)
const DEFAULT_TTL = 3600;

/**
 * Get cached value
 */
export async function cacheGet<T = any>(key: string): Promise<T | null> {
  try {
    const value = await redis.get(key);
    return value as T;
  } catch (error) {
    console.error('Cache get error:', error);
    return null;
  }
}

/**
 * Set cache value
 */
export async function cacheSet(
  key: string,
  value: any,
  ttl: number = DEFAULT_TTL
): Promise<void> {
  try {
    await redis.setex(key, ttl, JSON.stringify(value));
  } catch (error) {
    console.error('Cache set error:', error);
  }
}

/**
 * Delete cache key
 */
export async function cacheDel(key: string): Promise<void> {
  try {
    await redis.del(key);
  } catch (error) {
    console.error('Cache delete error:', error);
  }
}

/**
 * Check if key exists
 */
export async function cacheExists(key: string): Promise<boolean> {
  try {
    const exists = await redis.exists(key);
    return exists === 1;
  } catch (error) {
    console.error('Cache exists error:', error);
    return false;
  }
}

/**
 * Get or set pattern (cache-aside)
 */
export async function cacheGetOrSet<T>(
  key: string,
  fetcher: () => Promise<T>,
  ttl: number = DEFAULT_TTL
): Promise<T> {
  // Try to get from cache
  const cached = await cacheGet<T>(key);
  if (cached !== null) {
    return cached;
  }

  // Fetch fresh data
  const fresh = await fetcher();

  // Store in cache
  await cacheSet(key, fresh, ttl);

  return fresh;
}

/**
 * Invalidate cache by pattern
 */
export async function cacheInvalidatePattern(pattern: string): Promise<void> {
  try {
    const keys = await redis.keys(pattern);
    if (keys.length > 0) {
      await redis.del(...keys);
    }
  } catch (error) {
    console.error('Cache invalidate pattern error:', error);
  }
}

// Common cache keys
export const CacheKeys = {
  // User data
  user: (userId: string) => `user:${userId}`,
  userProfile: (userId: string) => `user:${userId}:profile`,
  userWorkspace: (userId: string) => `user:${userId}:workspace`,

  // Content
  content: (contentId: string) => `content:${contentId}`,
  contentCalendar: (workspaceId: string) => `content:calendar:${workspaceId}`,

  // Product research
  productScan: (scanId: string) => `product:scan:${scanId}`,
  productReport: (workspaceId: string) => `product:report:${workspaceId}`,

  // Analytics
  analytics: (workspaceId: string, period: string) =>
    `analytics:${workspaceId}:${period}`,

  // AI results (cache expensive AI calls)
  aiResult: (hash: string) => `ai:result:${hash}`,
};

// Cache TTLs (in seconds)
export const CacheTTL = {
  short: 300, // 5 minutes
  medium: 1800, // 30 minutes
  long: 3600, // 1 hour
  day: 86400, // 24 hours
  week: 604800, // 7 days
};

/**
 * Cache decorator for functions
 */
export function cached<T extends (...args: any[]) => Promise<any>>(
  keyFn: (...args: Parameters<T>) => string,
  ttl: number = DEFAULT_TTL
) {
  return function (
    target: any,
    propertyKey: string,
    descriptor: PropertyDescriptor
  ) {
    const originalMethod = descriptor.value;

    descriptor.value = async function (...args: Parameters<T>) {
      const cacheKey = keyFn(...args);

      return cacheGetOrSet(
        cacheKey,
        () => originalMethod.apply(this, args),
        ttl
      );
    };

    return descriptor;
  };
}

