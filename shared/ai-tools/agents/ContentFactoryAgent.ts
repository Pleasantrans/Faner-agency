/**
 * ContentFactoryAgent
 * AI Agent for generating marketing content across platforms
 */

import { getOpenAIClient } from '../clients/openai-client';
import { 
  buildContentPrompt, 
  build30DaysPrompt,
  buildEmailPrompt,
  SYSTEM_PROMPTS 
} from '../prompts/content-prompts';
import type { ContentGenerationParams } from '../config';

export interface GeneratedContent {
  id: string;
  platform: string;
  title?: string;
  content: string;
  hashtags: string[];
  cta: string;
  hook?: string;
  language: 'HT' | 'EN' | 'ES';
  createdAt: Date;
  metadata?: Record<string, any>;
}

export interface DailyContent {
  day: number;
  date: string;
  posts: Array<{
    platform: string;
    theme: string;
    content: string;
    hashtags: string[];
    scheduledTime: string;
    notes?: string;
  }>;
}

export interface EmailContent {
  subjectLine: string;
  previewText: string;
  body: string;
  cta: {
    text: string;
    url: string;
  };
  ps?: string;
}

export class ContentFactoryAgent {
  private language: 'HT' | 'EN' | 'ES';
  private client = getOpenAIClient();

  constructor(language: 'HT' | 'EN' | 'ES' = 'HT') {
    this.language = language;
  }

  /**
   * Generate a single post for a platform
   */
  async generatePost(params: ContentGenerationParams): Promise<GeneratedContent> {
    const prompt = buildContentPrompt({
      ...params,
      language: params.language || this.language,
    });

    const systemPrompt = SYSTEM_PROMPTS[params.language || this.language];

    try {
      const response = await this.client.generateJSON<{
        title?: string;
        content: string;
        hashtags: string[];
        cta: string;
        hook?: string;
      }>(prompt, undefined);

      const generatedContent: GeneratedContent = {
        id: this.generateId(),
        platform: params.platform,
        title: response.title,
        content: response.content,
        hashtags: response.hashtags || [],
        cta: response.cta,
        hook: response.hook,
        language: params.language || this.language,
        createdAt: new Date(),
        metadata: {
          theme: params.theme,
          targetAudience: params.targetAudience,
          tone: params.tone,
        },
      };

      return generatedContent;
    } catch (error) {
      console.error('Error generating post:', error);
      throw new Error(`Failed to generate post: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate 30 days of content
   */
  async generate30DaysContent(params: {
    workspaceId: string;
    themes: string[];
    platforms: string[];
    language?: 'HT' | 'EN' | 'ES';
    postsPerDay?: number;
  }): Promise<DailyContent[]> {
    const language = params.language || this.language;
    const prompt = build30DaysPrompt({
      themes: params.themes,
      platforms: params.platforms,
      language,
      postsPerDay: params.postsPerDay || 1,
    });

    const systemPrompt = SYSTEM_PROMPTS[language];

    try {
      // Generate in batches to avoid timeouts
      const batchSize = 7; // 1 week at a time
      const allContent: DailyContent[] = [];

      for (let day = 1; day <= 30; day += batchSize) {
        const endDay = Math.min(day + batchSize - 1, 30);
        const batchPrompt = `${prompt}\n\nGenerate days ${day} to ${endDay} only. Return an array of daily content.`;

        const batchResponse = await this.client.generateJSON<DailyContent[]>(batchPrompt, undefined);
        allContent.push(...batchResponse);

        // Small delay to avoid rate limits
        await this.sleep(1000);
      }

      return allContent;
    } catch (error) {
      console.error('Error generating 30 days content:', error);
      throw new Error(`Failed to generate 30 days content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate video script
   */
  async generateScript(params: {
    topic: string;
    duration: number; // in seconds
    platform: 'tiktok' | 'youtube' | 'instagram';
    language?: 'HT' | 'EN' | 'ES';
    tone?: string;
  }): Promise<{
    title: string;
    hook: string;
    scenes: Array<{
      timestamp: string;
      visualDescription: string;
      narration: string;
      onScreenText?: string;
    }>;
    cta: string;
    hashtags: string[];
  }> {
    const language = params.language || this.language;
    const systemPrompt = SYSTEM_PROMPTS[language];

    const prompt = `
Kreye yon script video pou ${params.platform}.

TOPIC: ${params.topic}
DURATION: ${params.duration} seconds
TONE: ${params.tone || 'engaging'}
LANG: ${language}

Generate a JSON with:
{
  "title": "Video title",
  "hook": "First 3 seconds hook (crucial!)",
  "scenes": [
    {
      "timestamp": "0:00-0:03",
      "visualDescription": "What viewer sees",
      "narration": "What is said",
      "onScreenText": "Text overlay (optional)"
    }
  ],
  "cta": "Call to action at end",
  "hashtags": ["#tag1", "#tag2"]
}

Make it ${params.duration} seconds total, split into logical scenes.
    `.trim();

    try {
      const response = await this.client.generateJSON(prompt, undefined);
      return response;
    } catch (error) {
      console.error('Error generating script:', error);
      throw new Error(`Failed to generate script: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate carousel content (for Instagram/LinkedIn)
   */
  async generateCarousel(params: {
    topic: string;
    slides: number;
    platform: 'instagram' | 'linkedin';
    language?: 'HT' | 'EN' | 'ES';
  }): Promise<{
    title: string;
    slides: Array<{
      number: number;
      title: string;
      content: string[];
      designNotes: string;
    }>;
    caption: string;
    hashtags: string[];
  }> {
    const language = params.language || this.language;
    const systemPrompt = SYSTEM_PROMPTS[language];

    const prompt = `
Create a ${params.slides}-slide carousel for ${params.platform}.

TOPIC: ${params.topic}
SLIDES: ${params.slides}
LANG: ${language}

Return JSON:
{
  "title": "Carousel title",
  "slides": [
    {
      "number": 1,
      "title": "Slide title",
      "content": ["Point 1", "Point 2"],
      "designNotes": "Visual suggestions"
    }
  ],
  "caption": "Post caption",
  "hashtags": ["#tag1"]
}
    `.trim();

    try {
      const response = await this.client.generateJSON(prompt, undefined);
      return response;
    } catch (error) {
      console.error('Error generating carousel:', error);
      throw new Error(`Failed to generate carousel: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Generate email content
   */
  async generateEmail(params: {
    subject: string;
    goal: string;
    targetAudience: string;
    language?: 'HT' | 'EN' | 'ES';
  }): Promise<EmailContent> {
    const language = params.language || this.language;
    const prompt = buildEmailPrompt({
      subject: params.subject,
      goal: params.goal,
      targetAudience: params.targetAudience,
      language,
    });

    const systemPrompt = SYSTEM_PROMPTS[language];

    try {
      const response = await this.client.generateJSON<EmailContent>(prompt, undefined);
      return response;
    } catch (error) {
      console.error('Error generating email:', error);
      throw new Error(`Failed to generate email: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  /**
   * Optimize existing content
   */
  async optimizeContent(params: {
    content: string;
    platform: string;
    goal: 'engagement' | 'conversion' | 'awareness';
    language?: 'HT' | 'EN' | 'ES';
  }): Promise<{
    original: string;
    optimized: string;
    improvements: string[];
    score: number;
  }> {
    const language = params.language || this.language;
    const systemPrompt = SYSTEM_PROMPTS[language];

    const prompt = `
Analyze and optimize this ${params.platform} content for ${params.goal}.

ORIGINAL CONTENT:
${params.content}

Return JSON:
{
  "original": "${params.content}",
  "optimized": "Improved version",
  "improvements": ["Change 1", "Change 2"],
  "score": 85
}

Score: 0-100 based on effectiveness for ${params.goal}.
    `.trim();

    try {
      const response = await this.client.generateJSON(prompt, undefined);
      return response;
    } catch (error) {
      console.error('Error optimizing content:', error);
      throw new Error(`Failed to optimize content: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  // Helper methods
  private generateId(): string {
    return `content_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private sleep(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }
}

// Export singleton instance
let contentFactoryAgent: ContentFactoryAgent | null = null;

export function getContentFactoryAgent(language: 'HT' | 'EN' | 'ES' = 'HT'): ContentFactoryAgent {
  if (!contentFactoryAgent || contentFactoryAgent['language'] !== language) {
    contentFactoryAgent = new ContentFactoryAgent(language);
  }
  return contentFactoryAgent;
}
