/**
 * API Route: Generate 30 Days Content
 * POST /api/content-ai/generate-30-days
 */

import { NextRequest, NextResponse } from 'next/server';
import { ContentFactoryAgent } from '@shared/ai-tools';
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
    const { themes, platforms, language = 'HT' } = body;

    // Get user's workspace
    const { data: userData } = await supabase
      .from('users')
      .select('workspace_id')
      .eq('id', user.id)
      .single();

    if (!userData?.workspace_id) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Generate content batch
    const agent = new ContentFactoryAgent(language);
    const batch = await agent.generate30DaysContent({
      workspaceId: userData.workspace_id,
      themes,
      platforms,
    });

    // Save all content items
    const savedItems = [];
    for (const item of batch.items) {
      const { data, error } = await supabase
        .from('content_library')
        .insert({
          workspace_id: userData.workspace_id,
          title: item.title,
          body: item.body,
          content_type: item.contentType,
          language: item.language,
          tags: item.tags,
          metadata: item.metadata,
        })
        .select()
        .single();

      if (!error && data) {
        savedItems.push(data);
      }
    }

    return NextResponse.json({
      success: true,
      count: savedItems.length,
      items: savedItems,
    });
  } catch (error: any) {
    console.error('Error generating 30 days content:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate content' },
      { status: 500 }
    );
  }
}

