import Stripe from 'stripe';

// Initialize Stripe
export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || '', {
  apiVersion: '2024-11-20.acacia',
  typescript: true,
});

// Pricing plans
export const PRICING_PLANS = {
  starter: {
    name: 'Starter',
    price: 97,
    priceId: process.env.STRIPE_PRICE_STARTER || 'price_starter',
    features: [
      '100 AI-generated posts/month',
      '10 product scans/month',
      '500 leads',
      'Email support',
      'All platforms',
    ],
  },
  pro: {
    name: 'Pro',
    price: 197,
    priceId: process.env.STRIPE_PRICE_PRO || 'price_pro',
    features: [
      'Unlimited AI content',
      'Unlimited product scans',
      'Unlimited leads',
      'Priority support',
      'All platforms',
      'Advanced analytics',
      'A/B testing',
    ],
  },
  enterprise: {
    name: 'Enterprise',
    price: 497,
    priceId: process.env.STRIPE_PRICE_ENTERPRISE || 'price_enterprise',
    features: [
      'Everything in Pro',
      'White-label options',
      'Dedicated account manager',
      'Custom integrations',
      'SLA guarantee',
      'Multi-workspace',
    ],
  },
};

// Create checkout session
export async function createCheckoutSession(params: {
  priceId: string;
  workspaceId: string;
  successUrl: string;
  cancelUrl: string;
}) {
  const session = await stripe.checkout.sessions.create({
    mode: 'subscription',
    payment_method_types: ['card'],
    line_items: [
      {
        price: params.priceId,
        quantity: 1,
      },
    ],
    success_url: params.successUrl,
    cancel_url: params.cancelUrl,
    metadata: {
      workspaceId: params.workspaceId,
    },
  });

  return session;
}

// Create customer portal session
export async function createPortalSession(customerId: string, returnUrl: string) {
  const session = await stripe.billingPortal.sessions.create({
    customer: customerId,
    return_url: returnUrl,
  });

  return session;
}

// Verify webhook signature
export function verifyWebhookSignature(payload: string, signature: string): Stripe.Event {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET || '';
  return stripe.webhooks.constructEvent(payload, signature, webhookSecret);
}

