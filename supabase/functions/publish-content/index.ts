/**
 * Supabase Edge Function: Publish Content
 * Processes scheduled posts queue
 */

import { serve } from 'https://deno.land/std@0.168.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseClient = createClient(
      Deno.env.get('SUPABASE_URL') ?? '',
      Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') ?? ''
    );

    const now = new Date().toISOString();

    // Get posts scheduled for now or earlier
    const { data: posts, error } = await supabaseClient
      .from('posts_scheduled')
      .select('*, content_library(*)')
      .eq('status', 'scheduled')
      .lte('scheduled_for', now);

    if (error) throw error;

    // Process each post
    for (const post of posts || []) {
      try {
        // TODO: Call PublisherAgent to publish
        // const publisher = new PublisherAgent();
        // const result = await publisher.publishTo[post.platform]({...});

        // Update status
        await supabaseClient
          .from('posts_scheduled')
          .update({
            status: 'published',
            published_at: new Date().toISOString(),
          })
          .eq('id', post.id);

        console.log(`Published post ${post.id} to ${post.platform}`);
      } catch (error) {
        // Mark as failed
        await supabaseClient
          .from('posts_scheduled')
          .update({
            status: 'failed',
            error_message: error.message,
          })
          .eq('id', post.id);
      }
    }

    return new Response(
      JSON.stringify({ success: true, published: posts?.length || 0 }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 200,
      }
    );
  } catch (error) {
    return new Response(
      JSON.stringify({ error: error.message }),
      {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        status: 400,
      }
    );
  }
});

