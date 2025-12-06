/**
 * Publishing Worker
 * Processes content publishing jobs
 */

import { Worker, Job } from 'bullmq';
import { QueueName, type PublishingJob } from '../config';
import { getPublisherAgent } from '../../ai-tools/agents/PublisherAgent';
import { Redis } from 'ioredis';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const publishWorker = new Worker<PublishingJob>(
  QueueName.CONTENT_PUBLISHING,
  async (job: Job<PublishingJob>) => {
    const { workspaceId, postId, platform, content } = job.data;

    console.log(`📤 Processing publishing job: ${job.id}`);
    console.log(`Post: ${postId}, Platform: ${platform}`);

    await job.updateProgress(20);

    const agent = getPublisherAgent();

    try {
      let result;

      // Publish to appropriate platform
      switch (platform) {
        case 'facebook':
          result = await agent.publishToFacebook({
            content: content.content,
            accessToken: 'placeholder', // Get from workspace settings
            pageId: 'placeholder',
          });
          break;

        case 'instagram':
          result = await agent.publishToInstagram({
            content: content.content,
            accessToken: 'placeholder',
            accountId: 'placeholder',
            imageUrl: content.imageUrl || '',
          });
          break;

        case 'twitter':
          result = await agent.publishToTwitter({
            content: content.content,
            apiKey: 'placeholder',
            apiSecret: 'placeholder',
            accessToken: 'placeholder',
            accessTokenSecret: 'placeholder',
          });
          break;

        default:
          throw new Error(`Unsupported platform: ${platform}`);
      }

      await job.updateProgress(80);

      // Update post status in database
      // await updatePostStatus(postId, result);

      await job.updateProgress(100);

      console.log(`✅ Published to ${platform}:`, result.postId);

      return {
        success: result.success,
        platform,
        postId: result.postId,
        url: result.url,
      };
    } catch (error) {
      console.error(`❌ Publishing to ${platform} failed:`, error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 10, // Can publish to multiple platforms simultaneously
  }
);

publishWorker.on('completed', (job) => {
  console.log(`✅ Publishing job ${job.id} completed`);
});

publishWorker.on('failed', (job, err) => {
  console.error(`❌ Publishing job ${job?.id} failed:`, err.message);
});

export default publishWorker;

