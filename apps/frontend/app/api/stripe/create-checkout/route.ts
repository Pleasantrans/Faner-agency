/**
 * API Route: Create Stripe Checkout Session
 * POST /api/stripe/create-checkout
 */

import { NextRequest, NextResponse } from 'next/server';
import { createCheckoutSession, getOrCreateCustomer, type PlanId } from '@/lib/stripe';
import { createClient } from '@supabase/supabase-js';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { planId, workspaceId, userEmail, userName } = body;

    if (!planId || !workspaceId || !userEmail) {
      return NextResponse.json(
        { error: 'Missing required fields' },
        { status: 400 }
      );
    }

    // Get or create Stripe customer
    const customer = await getOrCreateCustomer({
      email: userEmail,
      name: userName,
      workspaceId,
    });

    // Create checkout session
    const session = await createCheckoutSession({
      planId: planId as PlanId,
      customerId: customer.id,
      customerEmail: userEmail,
      workspaceId,
      successUrl: `${request.nextUrl.origin}/ht/client/dashboard?session_id={CHECKOUT_SESSION_ID}`,
      cancelUrl: `${request.nextUrl.origin}/ht/client/dashboard?canceled=true`,
    });

    return NextResponse.json({ sessionId: session.id, url: session.url });
  } catch (error) {
    console.error('Checkout session error:', error);
    return NextResponse.json(
      { error: 'Failed to create checkout session' },
      { status: 500 }
    );
  }
}

