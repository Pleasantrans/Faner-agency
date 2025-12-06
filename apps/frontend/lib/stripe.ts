/**
 * Stripe Integration
 * Payment processing for FANER AGENCY subscriptions
 */

import Stripe from 'stripe';

// Initialize Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
});

// Subscription Plans
export const PLANS = {
  starter: {
    id: 'starter',
    name: 'Starter',
    nameHT: 'Komanse',
    nameES: 'Inicial',
    price: 29,
    currency: 'USD',
    interval: 'month',
    priceId: process.env.STRIPE_PRICE_STARTER || 'price_starter',
    features: {
      posts: 100,
      workspaces: 1,
      leads: 1000,
      funnels: 3,
      support: 'email',
      aiCredits: 100,
    },
    featuresHT: [
      '100 posts/mwa',
      '1 workspace',
      '1,000 leads',
      '3 funnels',
      'Sipò pa email',
    ],
    featuresEN: [
      '100 posts/month',
      '1 workspace',
      '1,000 leads',
      '3 funnels',
      'Email support',
    ],
    featuresES: [
      '100 posts/mes',
      '1 espacio',
      '1,000 leads',
      '3 embudos',
      'Soporte por email',
    ],
  },
  pro: {
    id: 'pro',
    name: 'Pro Marketing',
    nameHT: 'Pro Marketing',
    nameES: 'Pro Marketing',
    price: 79,
    currency: 'USD',
    interval: 'month',
    priceId: process.env.STRIPE_PRICE_PRO || 'price_pro',
    features: {
      posts: -1, // unlimited
      workspaces: 5,
      leads: 10000,
      funnels: -1, // unlimited
      support: 'priority',
      aiCredits: 500,
    },
    featuresHT: [
      'Posts san limit',
      '5 workspaces',
      '10,000 leads',
      'Funnels san limit',
      'Sipò priyorite',
      'Analytics avanse',
    ],
    featuresEN: [
      'Unlimited posts',
      '5 workspaces',
      '10,000 leads',
      'Unlimited funnels',
      'Priority support',
      'Advanced analytics',
    ],
    featuresES: [
      'Posts ilimitados',
      '5 espacios',
      '10,000 leads',
      'Embudos ilimitados',
      'Soporte prioritario',
      'Análisis avanzado',
    ],
  },
  enterprise: {
    id: 'enterprise',
    name: 'Enterprise',
    nameHT: 'Antrepriz',
    nameES: 'Empresa',
    price: 299,
    currency: 'USD',
    interval: 'month',
    priceId: process.env.STRIPE_PRICE_ENTERPRISE || 'price_enterprise',
    features: {
      posts: -1,
      workspaces: -1,
      leads: -1,
      funnels: -1,
      support: 'dedicated',
      aiCredits: -1,
      whiteLabel: true,
      api: true,
    },
    featuresHT: [
      'Tout san limit',
      'White-label',
      'Aksè API',
      'Sipò dedye',
      'Entegrasyon kustom',
      'SLA garanti',
    ],
    featuresEN: [
      'Everything unlimited',
      'White-label',
      'API access',
      'Dedicated support',
      'Custom integrations',
      'SLA guarantee',
    ],
    featuresES: [
      'Todo ilimitado',
      'Marca blanca',
      'Acceso API',
      'Soporte dedicado',
      'Integraciones custom',
      'Garantía SLA',
    ],
  },
} as const;

export type PlanId = keyof typeof PLANS;

/**
 * Create Stripe checkout session
 */
export async function createCheckoutSession(params: {
  planId: PlanId;
  customerId?: string;
  customerEmail: string;
  workspaceId: string;
  successUrl: string;
  cancelUrl: string;
}): Promise<Stripe.Checkout.Session> {
  const plan = PLANS[params.planId];

  const session = await stripe.checkout.sessions.create({
    customer: params.customerId,
    customer_email: params.customerId ? undefined : params.customerEmail,
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: plan.priceId,
        quantity: 1,
      },
    ],
    metadata: {
      workspaceId: params.workspaceId,
      planId: params.planId,
    },
    subscription_data: {
      metadata: {
        workspaceId: params.workspaceId,
        planId: params.planId,
      },
    },
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    allow_promotion_codes: true,
  });

  return session;
}

/**
 * Create Stripe customer portal session
 */
export async function createPortalSession(params: {
  customerId: string;
  returnUrl: string;
}): Promise<Stripe.BillingPortal.Session> {
  const session = await stripe.billingPortal.sessions.create({
    customer: params.customerId,
    return_url: params.returnUrl,
  });

  return session;
}

/**
 * Get subscription details
 */
export async function getSubscription(
  subscriptionId: string
): Promise<Stripe.Subscription | null> {
  try {
    const subscription = await stripe.subscriptions.retrieve(subscriptionId);
    return subscription;
  } catch (error) {
    console.error('Error fetching subscription:', error);
    return null;
  }
}

/**
 * Cancel subscription
 */
export async function cancelSubscription(
  subscriptionId: string,
  immediately = false
): Promise<Stripe.Subscription> {
  if (immediately) {
    return await stripe.subscriptions.cancel(subscriptionId);
  } else {
    return await stripe.subscriptions.update(subscriptionId, {
      cancel_at_period_end: true,
    });
  }
}

/**
 * Update subscription
 */
export async function updateSubscription(params: {
  subscriptionId: string;
  newPlanId: PlanId;
}): Promise<Stripe.Subscription> {
  const subscription = await stripe.subscriptions.retrieve(
    params.subscriptionId
  );
  const newPlan = PLANS[params.newPlanId];

  return await stripe.subscriptions.update(params.subscriptionId, {
    items: [
      {
        id: subscription.items.data[0].id,
        price: newPlan.priceId,
      },
    ],
    proration_behavior: 'create_prorations',
  });
}

/**
 * Create or get Stripe customer
 */
export async function getOrCreateCustomer(params: {
  email: string;
  name?: string;
  workspaceId: string;
}): Promise<Stripe.Customer> {
  // Try to find existing customer
  const customers = await stripe.customers.list({
    email: params.email,
    limit: 1,
  });

  if (customers.data.length > 0) {
    return customers.data[0];
  }

  // Create new customer
  return await stripe.customers.create({
    email: params.email,
    name: params.name,
    metadata: {
      workspaceId: params.workspaceId,
    },
  });
}

/**
 * Verify webhook signature
 */
export function verifyWebhookSignature(
  payload: string | Buffer,
  signature: string
): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET!;
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

/**
 * Get usage for metered billing (if needed later)
 */
export async function recordUsage(params: {
  subscriptionItemId: string;
  quantity: number;
  action?: 'increment' | 'set';
}): Promise<Stripe.UsageRecord> {
  return await stripe.subscriptionItems.createUsageRecord(
    params.subscriptionItemId,
    {
      quantity: params.quantity,
      action: params.action || 'increment',
      timestamp: Math.floor(Date.now() / 1000),
    }
  );
}

