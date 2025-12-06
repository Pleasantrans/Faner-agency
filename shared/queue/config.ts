/**
 * BullMQ Queue Configuration
 * Job queue system for async tasks
 */

import { Queue, Worker, QueueEvents } from 'bullmq';
import { Redis } from 'ioredis';

// Redis connection
const connection = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
  maxRetriesPerRequest: null,
});

// Queue names
export enum QueueName {
  CONTENT_GENERATION = 'content-generation',
  PRODUCT_RESEARCH = 'product-research',
  CONTENT_PUBLISHING = 'content-publishing',
  EMAIL_SENDING = 'email-sending',
  ANALYTICS_PROCESSING = 'analytics-processing',
}

// Job data types
export interface ContentGenerationJob {
  workspaceId: string;
  userId: string;
  theme: string;
  platforms: string[];
  language: 'HT' | 'EN' | 'ES';
  count: number;
}

export interface ProductResearchJob {
  workspaceId: string;
  userId: string;
  keywords: string[];
  platforms: ('tiktok' | 'amazon' | 'google_trends')[];
}

export interface PublishingJob {
  workspaceId: string;
  postId: string;
  platform: string;
  content: any;
  scheduledTime?: Date;
}

export interface EmailJob {
  to: string[];
  subject: string;
  template: string;
  data: Record<string, any>;
}

export interface AnalyticsJob {
  workspaceId: string;
  eventType: string;
  data: Record<string, any>;
}

// Create queues
export const queues = {
  contentGeneration: new Queue<ContentGenerationJob>(QueueName.CONTENT_GENERATION, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 2000,
      },
      removeOnComplete: {
        age: 24 * 3600, // Keep completed jobs for 24 hours
        count: 1000,
      },
      removeOnFail: {
        age: 7 * 24 * 3600, // Keep failed jobs for 7 days
      },
    },
  }),

  productResearch: new Queue<ProductResearchJob>(QueueName.PRODUCT_RESEARCH, {
    connection,
    defaultJobOptions: {
      attempts: 2,
      backoff: {
        type: 'exponential',
        delay: 5000,
      },
    },
  }),

  publishing: new Queue<PublishingJob>(QueueName.CONTENT_PUBLISHING, {
    connection,
    defaultJobOptions: {
      attempts: 5,
      backoff: {
        type: 'exponential',
        delay: 1000,
      },
    },
  }),

  email: new Queue<EmailJob>(QueueName.EMAIL_SENDING, {
    connection,
    defaultJobOptions: {
      attempts: 3,
      backoff: {
        type: 'fixed',
        delay: 3000,
      },
    },
  }),

  analytics: new Queue<AnalyticsJob>(QueueName.ANALYTICS_PROCESSING, {
    connection,
    defaultJobOptions: {
      attempts: 2,
      removeOnComplete: true,
    },
  }),
};

// Queue events for monitoring
export const queueEvents = {
  contentGeneration: new QueueEvents(QueueName.CONTENT_GENERATION, { connection }),
  productResearch: new QueueEvents(QueueName.PRODUCT_RESEARCH, { connection }),
  publishing: new QueueEvents(QueueName.CONTENT_PUBLISHING, { connection }),
  email: new QueueEvents(QueueName.EMAIL_SENDING, { connection }),
  analytics: new QueueEvents(QueueName.ANALYTICS_PROCESSING, { connection }),
};

// Helper to add jobs
export async function addContentGenerationJob(
  data: ContentGenerationJob,
  options?: {
    priority?: number;
    delay?: number;
  }
) {
  return queues.contentGeneration.add('generate-content', data, options);
}

export async function addProductResearchJob(
  data: ProductResearchJob,
  options?: {
    priority?: number;
  }
) {
  return queues.productResearch.add('research-products', data, options);
}

export async function addPublishingJob(
  data: PublishingJob,
  options?: {
    delay?: number;
  }
) {
  const delay = data.scheduledTime 
    ? data.scheduledTime.getTime() - Date.now()
    : options?.delay;

  return queues.publishing.add('publish-content', data, { delay });
}

export async function addEmailJob(
  data: EmailJob,
  options?: {
    priority?: number;
  }
) {
  return queues.email.add('send-email', data, options);
}

export async function addAnalyticsJob(data: AnalyticsJob) {
  return queues.analytics.add('process-analytics', data);
}

// Graceful shutdown
export async function closeQueues() {
  await Promise.all([
    queues.contentGeneration.close(),
    queues.productResearch.close(),
    queues.publishing.close(),
    queues.email.close(),
    queues.analytics.close(),
  ]);

  await connection.quit();
}

