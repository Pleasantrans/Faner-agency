/**
 * RAG Engine - Retrieval Augmented Generation
 * Manages memory and vector embeddings for AI agents
 */

import OpenAI from 'openai';
import { LanguageCode, MemoryType } from '../db/types';
import { supabase, createServerClient } from '../db/supabase';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface MemoryItem {
  id: string;
  workspaceId: string;
  agentName: string;
  language: LanguageCode;
  memoryType: MemoryType;
  content: string;
  embedding?: number[];
  metadata?: Record<string, any>;
}

interface RetrievalResult {
  content: string;
  score: number;
  metadata?: Record<string, any>;
}

export class RAGEngine {
  /**
   * Generate embedding for text
   */
  async embed(text: string, language: LanguageCode = 'HT'): Promise<number[]> {
    try {
      const response = await openai.embeddings.create({
        model: 'text-embedding-ada-002',
        input: text,
      });

      return response.data[0].embedding;
    } catch (error) {
      console.error('Error generating embedding:', error);
      throw error;
    }
  }

  /**
   * Save memory to database
   */
  async saveMemory(params: {
    workspaceId: string;
    agentName: string;
    language: LanguageCode;
    memoryType: MemoryType;
    content: string;
    metadata?: Record<string, any>;
  }): Promise<string> {
    try {
      // Generate embedding
      const embedding = await this.embed(params.content, params.language);

      // Save to database
      const { data, error } = await supabase
        .from('agent_memory')
        .insert({
          workspace_id: params.workspaceId,
          agent_name: params.agentName,
          language: params.language,
          memory_type: params.memoryType,
          content: params.content,
          embedding: `[${embedding.join(',')}]`, // Store as PostgreSQL array
          metadata: params.metadata || {},
        })
        .select('id')
        .single();

      if (error) throw error;
      return data.id;
    } catch (error) {
      console.error('Error saving memory:', error);
      throw error;
    }
  }

  /**
   * Retrieve similar memories using vector search
   */
  async retrieve(params: {
    workspaceId: string;
    language: LanguageCode;
    query: string;
    topK?: number;
    agentName?: string;
    memoryType?: MemoryType;
  }): Promise<RetrievalResult[]> {
    try {
      const topK = params.topK || 5;

      // Generate query embedding
      const queryEmbedding = await this.embed(params.query, params.language);

      // Build query
      let queryBuilder = supabase
        .from('agent_memory')
        .select('content, metadata, embedding')
        .eq('workspace_id', params.workspaceId)
        .eq('language', params.language);

      if (params.agentName) {
        queryBuilder = queryBuilder.eq('agent_name', params.agentName);
      }

      if (params.memoryType) {
        queryBuilder = queryBuilder.eq('memory_type', params.memoryType);
      }

      // Execute query
      const { data, error } = await queryBuilder;

      if (error) throw error;

      if (!data || data.length === 0) {
        return [];
      }

      // Calculate cosine similarity
      const results = data
        .map((item) => {
          if (!item.embedding) return null;

          // Parse embedding array
          const embedding = Array.isArray(item.embedding)
            ? item.embedding
            : JSON.parse(item.embedding as any);

          // Calculate cosine similarity
          const similarity = this.cosineSimilarity(queryEmbedding, embedding);

          return {
            content: item.content,
            score: similarity,
            metadata: item.metadata,
          };
        })
        .filter((r): r is RetrievalResult => r !== null)
        .sort((a, b) => b.score - a.score)
        .slice(0, topK);

      return results;
    } catch (error) {
      console.error('Error retrieving memory:', error);
      // Fallback: simple text search
      return this.fallbackTextSearch(params);
    }
  }

  /**
   * Fallback text search if vector search fails
   */
  private async fallbackTextSearch(params: {
    workspaceId: string;
    language: LanguageCode;
    query: string;
    topK?: number;
    agentName?: string;
  }): Promise<RetrievalResult[]> {
    const { data, error } = await supabase
      .from('agent_memory')
      .select('content, metadata')
      .eq('workspace_id', params.workspaceId)
      .eq('language', params.language)
      .ilike('content', `%${params.query}%`)
      .limit(params.topK || 5);

    if (error || !data) {
      return [];
    }

    return data.map((item) => ({
      content: item.content,
      score: 0.5, // Default score for text search
      metadata: item.metadata,
    }));
  }

  /**
   * Calculate cosine similarity between two vectors
   */
  private cosineSimilarity(vecA: number[], vecB: number[]): number {
    if (vecA.length !== vecB.length) {
      throw new Error('Vectors must have the same length');
    }

    let dotProduct = 0;
    let normA = 0;
    let normB = 0;

    for (let i = 0; i < vecA.length; i++) {
      dotProduct += vecA[i] * vecB[i];
      normA += vecA[i] * vecA[i];
      normB += vecB[i] * vecB[i];
    }

    return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
  }

  /**
   * Augment prompt with retrieved context
   */
  async augmentPromptWithContext(params: {
    workspaceId: string;
    language: LanguageCode;
    query: string;
    agentName?: string;
    topK?: number;
  }): Promise<string> {
    const retrieved = await this.retrieve({
      workspaceId: params.workspaceId,
      language: params.language,
      query: params.query,
      agentName: params.agentName,
      topK: params.topK || 5,
    });

    if (retrieved.length === 0) {
      return params.query;
    }

    const context = retrieved
      .map((r, i) => `[${i + 1}] ${r.content}`)
      .join('\n\n');

    return `Kontèks ki soti nan memwa sistèm nan:\n\n${context}\n\nKesyon: ${params.query}`;
  }

  /**
   * Delete old memories (cleanup)
   */
  async cleanupOldMemories(params: {
    workspaceId: string;
    memoryType: MemoryType;
    daysOld: number;
  }): Promise<number> {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - params.daysOld);

    const { data, error } = await supabase
      .from('agent_memory')
      .delete()
      .eq('workspace_id', params.workspaceId)
      .eq('memory_type', params.memoryType)
      .lt('created_at', cutoffDate.toISOString())
      .select('id');

    if (error) {
      console.error('Error cleaning up memories:', error);
      return 0;
    }

    return data?.length || 0;
  }
}

