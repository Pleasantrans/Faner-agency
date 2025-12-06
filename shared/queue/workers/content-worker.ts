/**
 * Content Generation Worker
 * Processes content generation jobs
 */

import { Worker, Job } from 'bullmq';
import { QueueName, type ContentGenerationJob } from '../config';
import { getContentFactoryAgent } from '../../ai-tools/agents/ContentFactoryAgent';
import { Redis } from 'ioredis';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const contentWorker = new Worker<ContentGenerationJob>(
  QueueName.CONTENT_GENERATION,
  async (job: Job<ContentGenerationJob>) => {
    const { workspaceId, theme, platforms, language, count } = job.data;

    console.log(`📝 Processing content generation job: ${job.id}`);
    console.log(`Workspace: ${workspaceId}, Theme: ${theme}, Count: ${count}`);

    // Update progress
    await job.updateProgress(10);

    const agent = getContentFactoryAgent(language);
    const generatedContent = [];

    try {
      // Generate content for each platform
      for (let i = 0; i < count; i++) {
        const platform = platforms[i % platforms.length];

        await job.updateProgress(10 + (i / count) * 80);

        const content = await agent.generatePost({
          theme,
          platform,
          language,
        });

        generatedContent.push(content);

        // Small delay to avoid rate limits
        await new Promise(resolve => setTimeout(resolve, 500));
      }

      // Save to database (placeholder)
      // await saveContentToDatabase(workspaceId, generatedContent);

      await job.updateProgress(100);

      console.log(`✅ Generated ${generatedContent.length} content pieces`);

      return {
        success: true,
        count: generatedContent.length,
        content: generatedContent,
      };
    } catch (error) {
      console.error('❌ Content generation failed:', error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 5, // Process 5 jobs simultaneously
  }
);

// Event listeners
contentWorker.on('completed', (job) => {
  console.log(`✅ Job ${job.id} completed successfully`);
});

contentWorker.on('failed', (job, err) => {
  console.error(`❌ Job ${job?.id} failed:`, err.message);
});

contentWorker.on('progress', (job, progress) => {
  console.log(`⏳ Job ${job.id} progress: ${progress}%`);
});

export default contentWorker;

