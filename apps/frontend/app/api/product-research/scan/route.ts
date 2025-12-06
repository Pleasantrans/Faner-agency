/**
 * API Route: Product Research Scan
 * POST /api/product-research/scan
 */

import { NextRequest, NextResponse } from 'next/server';
import { ProductHunterAgent } from '@shared/ai-tools';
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
    const { source, keywords, category, language = 'HT' } = body;

    // Get user's workspace
    const { data: userData } = await supabase
      .from('users')
      .select('workspace_id')
      .eq('id', user.id)
      .single();

    if (!userData?.workspace_id) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    const agent = new ProductHunterAgent(language);
    let results = [];

    // Scan based on source
    switch (source) {
      case 'tiktok':
        results = await agent.scanTikTok(keywords);
        break;
      case 'amazon':
        results = await agent.scanAmazon(category);
        break;
      case 'google_trends':
        if (!keywords || keywords.length === 0) {
          return NextResponse.json({ error: 'Keywords required for Google Trends' }, { status: 400 });
        }
        results = await agent.scanGoogleTrends(keywords);
        break;
      default:
        return NextResponse.json({ error: 'Invalid source' }, { status: 400 });
    }

    // Score products
    const scoredResults = await Promise.all(
      results.map(async (product) => {
        const score = await agent.scoreProduct(product);
        return { ...product, score };
      })
    );

    // Save products to database
    const savedProducts = [];
    for (const product of scoredResults) {
      const { data, error } = await supabase
        .from('products')
        .insert({
          workspace_id: userData.workspace_id,
          name: product.name,
          description: product.description,
          language,
          source: product.source,
          score: product.score,
          margin_estimate: product.marginEstimate,
          price_usd: product.priceUsd,
          metadata: product.metadata,
        })
        .select()
        .single();

      if (!error && data) {
        savedProducts.push(data);
      }
    }

    // Generate report
    const report = await agent.generateReport(scoredResults);

    // Save report
    const { data: reportData } = await supabase
      .from('product_research_reports')
      .insert({
        workspace_id: userData.workspace_id,
        raw_data: { results: scoredResults },
        summary: report,
        language,
      })
      .select()
      .single();

    return NextResponse.json({
      success: true,
      products: savedProducts,
      report: reportData,
    });
  } catch (error: any) {
    console.error('Error scanning products:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to scan products' },
      { status: 500 }
    );
  }
}

