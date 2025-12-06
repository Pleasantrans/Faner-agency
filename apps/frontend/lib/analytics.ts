/**
 * Analytics Integration
 * PostHog + Custom Events
 */

import posthog from 'posthog-js';

// Initialize PostHog
export function initAnalytics() {
  if (typeof window !== 'undefined' && process.env.NEXT_PUBLIC_POSTHOG_KEY) {
    posthog.init(process.env.NEXT_PUBLIC_POSTHOG_KEY, {
      api_host: process.env.NEXT_PUBLIC_POSTHOG_HOST || 'https://app.posthog.com',
      loaded: (ph) => {
        if (process.env.NODE_ENV === 'development') {
          ph.opt_out_capturing(); // Disable in dev
        }
      },
    });
  }
}

// Track page views
export function trackPageView(url: string) {
  if (typeof window !== 'undefined') {
    posthog.capture('$pageview', {
      $current_url: url,
    });
  }
}

// Track custom events
export function trackEvent(
  eventName: string,
  properties?: Record<string, any>
) {
  if (typeof window !== 'undefined') {
    posthog.capture(eventName, properties);
  }
}

// Identify user
export function identifyUser(userId: string, traits?: Record<string, any>) {
  if (typeof window !== 'undefined') {
    posthog.identify(userId, traits);
  }
}

// Common analytics events
export const Analytics = {
  // Content events
  contentGenerated: (params: {
    platform: string;
    language: string;
    theme: string;
  }) => trackEvent('content_generated', params),

  content30DaysCreated: (params: {
    platforms: string[];
    themes: string[];
  }) => trackEvent('content_30days_created', params),

  // Product research events
  productScanStarted: (params: {
    platforms: string[];
    keywords: string[];
  }) => trackEvent('product_scan_started', params),

  productScanCompleted: (params: {
    totalProducts: number;
    topScore: number;
  }) => trackEvent('product_scan_completed', params),

  // Publishing events
  postScheduled: (params: {
    platform: string;
    scheduledTime: string;
  }) => trackEvent('post_scheduled', params),

  postPublished: (params: {
    platform: string;
    success: boolean;
  }) => trackEvent('post_published', params),

  // Payment events
  subscriptionStarted: (params: {
    plan: string;
    price: number;
  }) => trackEvent('subscription_started', params),

  subscriptionUpgraded: (params: {
    from: string;
    to: string;
  }) => trackEvent('subscription_upgraded', params),

  subscriptionCancelled: (params: {
    plan: string;
    reason?: string;
  }) => trackEvent('subscription_cancelled', params),

  // User events
  userSignedUp: (params: {
    method: string;
    language: string;
  }) => trackEvent('user_signed_up', params),

  userLoggedIn: (params: {
    role: string;
  }) => trackEvent('user_logged_in', params),

  // Feature usage
  featureUsed: (featureName: string, metadata?: Record<string, any>) =>
    trackEvent('feature_used', { feature: featureName, ...metadata }),

  // Errors
  errorOccurred: (params: {
    error: string;
    location: string;
    severity: 'low' | 'medium' | 'high';
  }) => trackEvent('error_occurred', params),

  // Performance
  performanceMetric: (params: {
    metric: string;
    value: number;
    unit: string;
  }) => trackEvent('performance_metric', params),
};

// Reset analytics on logout
export function resetAnalytics() {
  if (typeof window !== 'undefined') {
    posthog.reset();
  }
}

