/**
 * API Route: Create Affiliate Link
 * POST /api/affiliate/create-link
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@shared/db/supabase';

export const dynamic = 'force-dynamic';

export async function POST(request: NextRequest) {
  try {
    const supabase = createServerClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { productUrl, productName } = body;

    // Get user's workspace
    const { data: userData } = await supabase
      .from('users')
      .select('workspace_id')
      .eq('id', user.id)
      .single();

    if (!userData?.workspace_id) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Generate affiliate link
    const affiliateId = crypto.randomUUID();
    const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000';
    const affiliateLink = `${baseUrl}/a/${affiliateId}?redirect=${encodeURIComponent(productUrl)}`;

    // Save to metadata (you might want a dedicated affiliate_links table)
    const { error } = await supabase
      .from('transactions')
      .insert({
        workspace_id: userData.workspace_id,
        amount: 0,
        currency: 'USD',
        type: 'affiliate_commission',
        status: 'pending',
        metadata: {
          affiliateId,
          productUrl,
          productName,
          affiliateLink,
        },
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    return NextResponse.json({
      success: true,
      affiliateLink,
      affiliateId,
    });
  } catch (error: any) {
    console.error('Error creating affiliate link:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to create affiliate link' },
      { status: 500 }
    );
  }
}

