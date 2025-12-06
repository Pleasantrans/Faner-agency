/**
 * Cron Job: Publish Content Queue
 * Called by Vercel cron every 15 minutes
 */

import { NextRequest, NextResponse } from 'next/server';
import { createServerClient } from '@shared/db/supabase';
import { PublisherAgent } from '@shared/ai-tools';

export const dynamic = 'force-dynamic';

export async function GET(request: NextRequest) {
  // Verify cron secret
  const authHeader = request.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  try {
    const supabase = createServerClient();
    const now = new Date().toISOString();

    // Get posts scheduled for now or earlier
    const { data: posts, error } = await supabase
      .from('posts_scheduled')
      .select('*, content_library(*)')
      .eq('status', 'scheduled')
      .lte('scheduled_for', now)
      .limit(50); // Process in batches

    if (error) throw error;

    const publisher = new PublisherAgent();
    let published = 0;
    let failed = 0;

    for (const post of posts || []) {
      try {
        let result;
        const content = post.content_library;

        switch (post.platform) {
          case 'tiktok':
            result = await publisher.publishToTikTok({
              content: content?.body || '',
              hashtags: content?.metadata?.hashtags,
            });
            break;
          case 'x':
            result = await publisher.publishToX({
              content: content?.body || '',
            });
            break;
          case 'youtube':
            result = await publisher.publishToYouTube({
              title: content?.title || '',
              description: content?.body || '',
              videoUrl: content?.metadata?.videoUrl || '',
              tags: content?.tags,
            });
            break;
          case 'telegram':
            result = await publisher.publishToTelegram({
              channelId: post.metadata?.channelId || '',
              content: content?.body || '',
            });
            break;
          default:
            throw new Error(`Unsupported platform: ${post.platform}`);
        }

        if (result.success) {
          await supabase
            .from('posts_scheduled')
            .update({
              status: 'published',
              published_at: new Date().toISOString(),
            })
            .eq('id', post.id);
          published++;
        } else {
          throw new Error(result.error || 'Publishing failed');
        }
      } catch (error: any) {
        await supabase
          .from('posts_scheduled')
          .update({
            status: 'failed',
            error_message: error.message,
          })
          .eq('id', post.id);
        failed++;
      }
    }

    return NextResponse.json({
      success: true,
      published,
      failed,
      total: posts?.length || 0,
    });
  } catch (error: any) {
    console.error('Error processing publish queue:', error);
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

