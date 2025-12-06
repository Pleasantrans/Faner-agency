declare module '@shared/db/supabase' {
  import { SupabaseClient } from '@supabase/supabase-js';
  
  export const supabase: SupabaseClient;
  export function createServerClient(): SupabaseClient;
}

declare module '@shared/db/types' {
  export interface User {
    id: string;
    email: string;
    full_name: string;
    role: 'user' | 'admin' | 'super_admin';
    workspace_id?: string;
    created_at: string;
  }
  
  export interface Workspace {
    id: string;
    name: string;
    owner_user_id: string;
    created_at: string;
  }
}

declare module '@shared/ai-tools' {
  export class StrategistAgent {
    constructor(language: string);
  }
  export class ProductHunterAgent {
    constructor(language: string);
    scanTikTok(keywords: string[]): Promise<any[]>;
    scanAmazon(category: string): Promise<any[]>;
    scanGoogleTrends(keywords: string[]): Promise<any[]>;
    scoreProduct(product: any): Promise<number>;
  }
  export class ContentFactoryAgent {
    constructor(language: string);
  }
  export class PublisherAgent {
    constructor(language: string);
  }
  export class SalesAgent {
    constructor(language: string);
  }
}

declare module '@shared/memory' {
  export class RAGEngine {
    static embed(text: string, language: string): Promise<number[]>;
    static saveMemory(item: any): Promise<void>;
    static retrieve(workspaceId: string, language: string, query: string, topK: number): Promise<any[]>;
    static augmentPromptWithContext(query: string, docs: any[]): string;
  }
}

declare module '@shared/auth/types' {
  export type UserRole = 'user' | 'admin' | 'super_admin';
}

