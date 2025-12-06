/**
 * OpenAI Client
 * Unified client for OpenAI API interactions
 */

import OpenAI from 'openai';
import { AI_CONFIG, type AIResponse } from '../config';

export class OpenAIClient {
  private client: OpenAI;
  private model: string;

  constructor(apiKey?: string) {
    this.client = new OpenAI({
      apiKey: apiKey || AI_CONFIG.openai.apiKey,
    });
    this.model = AI_CONFIG.openai.model;
  }

  async generateText(prompt: string, options?: {
    temperature?: number;
    maxTokens?: number;
    systemPrompt?: string;
  }): Promise<AIResponse> {
    const startTime = Date.now();

    try {
      const response = await this.client.chat.completions.create({
        model: this.model,
        messages: [
          ...(options?.systemPrompt ? [{ role: 'system' as const, content: options.systemPrompt }] : []),
          { role: 'user' as const, content: prompt },
        ],
        temperature: options?.temperature ?? AI_CONFIG.openai.temperature,
        max_tokens: options?.maxTokens ?? AI_CONFIG.openai.maxTokens,
      });

      const content = response.choices[0]?.message?.content || '';
      const tokensUsed = response.usage?.total_tokens || 0;

      return {
        content,
        tokensUsed,
        provider: 'openai',
        model: this.model,
        timestamp: new Date(),
      };
    } catch (error) {
      console.error('OpenAI API Error:', error);
      throw new Error(`OpenAI generation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateEmbedding(text: string): Promise<number[]> {
    try {
      const response = await this.client.embeddings.create({
        model: AI_CONFIG.openai.embeddingModel,
        input: text,
      });

      return response.data[0]?.embedding || [];
    } catch (error) {
      console.error('OpenAI Embedding Error:', error);
      throw new Error(`OpenAI embedding failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  async generateJSON<T = any>(prompt: string, schema?: string): Promise<T> {
    const systemPrompt = `You are a helpful assistant that always responds with valid JSON.${
      schema ? ` The response must match this schema: ${schema}` : ''
    }`;

    const response = await this.generateText(prompt, {
      systemPrompt,
      temperature: 0.3,
    });

    try {
      return JSON.parse(response.content) as T;
    } catch (error) {
      console.error('JSON parsing error:', error);
      throw new Error('Failed to parse JSON response from OpenAI');
    }
  }

  async generateBatch(prompts: string[], options?: {
    temperature?: number;
    maxTokens?: number;
    systemPrompt?: string;
  }): Promise<AIResponse[]> {
    const promises = prompts.map(prompt => this.generateText(prompt, options));
    return Promise.all(promises);
  }
}

// Singleton instance
let openAIClient: OpenAIClient | null = null;

export function getOpenAIClient(): OpenAIClient {
  if (!openAIClient) {
    openAIClient = new OpenAIClient();
  }
  return openAIClient;
}

