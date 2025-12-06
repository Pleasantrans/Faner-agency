/**
 * API Route: Generate Post
 * POST /api/content-ai/generate-post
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
    const { theme, platform, targetAudience, callToAction, language = 'HT' } = body;

    // Get user's workspace
    const { data: userData } = await supabase
      .from('users')
      .select('workspace_id')
      .eq('id', user.id)
      .single();

    if (!userData?.workspace_id) {
      return NextResponse.json({ error: 'Workspace not found' }, { status: 404 });
    }

    // Generate content
    const agent = new ContentFactoryAgent(language);
    const content = await agent.generatePost({
      theme,
      platform,
      targetAudience,
      callToAction,
    });

    // Save to content library
    const { data: savedContent, error: saveError } = await supabase
      .from('content_library')
      .insert({
        workspace_id: userData.workspace_id,
        title: content.title,
        body: content.body,
        content_type: content.contentType,
        language: content.language,
        tags: content.tags,
        metadata: content.metadata,
      })
      .select()
      .single();

    if (saveError) {
      console.error('Error saving content:', saveError);
    }

    return NextResponse.json({
      success: true,
      content: savedContent || content,
    });
  } catch (error: any) {
    console.error('Error generating post:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to generate post' },
      { status: 500 }
    );
  }
}

