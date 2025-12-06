/**
 * Product Research Worker
 * Processes product research jobs
 */

import { Worker, Job } from 'bullmq';
import { QueueName, type ProductResearchJob } from '../config';
import { getProductHunterAgent } from '../../ai-tools/agents/ProductHunterAgent';
import { Redis } from 'ioredis';

const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

export const productWorker = new Worker<ProductResearchJob>(
  QueueName.PRODUCT_RESEARCH,
  async (job: Job<ProductResearchJob>) => {
    const { workspaceId, keywords, platforms } = job.data;

    console.log(`🔍 Processing product research job: ${job.id}`);
    console.log(`Workspace: ${workspaceId}, Keywords: ${keywords.join(', ')}`);

    await job.updateProgress(10);

    const agent = getProductHunterAgent();

    try {
      const allProducts = [];
      const trends = [];

      // Scan each platform
      for (let i = 0; i < platforms.length; i++) {
        const platform = platforms[i];
        await job.updateProgress(10 + (i / platforms.length) * 60);

        if (platform === 'tiktok') {
          const products = await agent.scanTikTok(keywords);
          allProducts.push(...products);
        } else if (platform === 'amazon') {
          const products = await agent.scanAmazon();
          allProducts.push(...products);
        } else if (platform === 'google_trends') {
          const trendData = await agent.scanGoogleTrends(keywords);
          trends.push(...trendData);
        }

        await new Promise(resolve => setTimeout(resolve, 1000));
      }

      await job.updateProgress(70);

      // Generate report
      const report = await agent.generateReport({
        workspaceId,
        products: allProducts,
        trends,
      });

      await job.updateProgress(90);

      // Save to database (placeholder)
      // await saveReportToDatabase(workspaceId, report);

      await job.updateProgress(100);

      console.log(`✅ Research complete: ${allProducts.length} products found`);

      return {
        success: true,
        productsFound: allProducts.length,
        report,
      };
    } catch (error) {
      console.error('❌ Product research failed:', error);
      throw error;
    }
  },
  {
    connection,
    concurrency: 3,
  }
);

productWorker.on('completed', (job) => {
  console.log(`✅ Product research job ${job.id} completed`);
});

productWorker.on('failed', (job, err) => {
  console.error(`❌ Product research job ${job?.id} failed:`, err.message);
});

export default productWorker;

