/**
 * Database Types (generated from Supabase schema)
 * Run: npx supabase gen types typescript --project-id <project-id> > shared/db/types.ts
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type UserRole = 'super_admin' | 'client_owner' | 'client_user';
export type WorkspaceStatus = 'active' | 'suspended' | 'cancelled';
export type PlanType = 'free' | 'pro' | 'enterprise';
export type LanguageCode = 'HT' | 'EN' | 'ES';
export type ContentType = 'post' | 'script' | 'carousel' | 'email' | 'video';
export type PlatformType = 'tiktok' | 'x' | 'youtube' | 'instagram' | 'telegram' | 'whatsapp' | 'facebook';
export type PostStatus = 'draft' | 'scheduled' | 'published' | 'failed';
export type LeadStage = 'new' | 'contacted' | 'qualified' | 'converted' | 'lost';
export type TransactionType = 'affiliate_commission' | 'subscription' | 'refund';
export type TransactionStatus = 'pending' | 'completed' | 'failed' | 'cancelled';
export type MemoryType = 'short' | 'long';

export interface Database {
  public: {
    Tables: {
      workspaces: {
        Row: {
          id: string;
          name: string;
          default_language: LanguageCode;
          plan_type: PlanType;
          owner_user_id: string | null;
          status: WorkspaceStatus;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          default_language?: LanguageCode;
          plan_type?: PlanType;
          owner_user_id?: string | null;
          status?: WorkspaceStatus;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          name?: string;
          default_language?: LanguageCode;
          plan_type?: PlanType;
          owner_user_id?: string | null;
          status?: WorkspaceStatus;
          created_at?: string;
          updated_at?: string;
        };
      };
      users: {
        Row: {
          id: string;
          email: string;
          password_hash: string | null;
          full_name: string;
          role: UserRole;
          workspace_id: string | null;
          preferred_language: LanguageCode;
          is_active: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          email: string;
          password_hash?: string | null;
          full_name: string;
          role?: UserRole;
          workspace_id?: string | null;
          preferred_language?: LanguageCode;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          email?: string;
          password_hash?: string | null;
          full_name?: string;
          role?: UserRole;
          workspace_id?: string | null;
          preferred_language?: LanguageCode;
          is_active?: boolean;
          created_at?: string;
          updated_at?: string;
        };
      };
      products: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          description: string | null;
          language: LanguageCode;
          status: string | null;
          source: string | null;
          score: number | null;
          margin_estimate: number | null;
          price_usd: number | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          name: string;
          description?: string | null;
          language?: LanguageCode;
          status?: string | null;
          source?: string | null;
          score?: number | null;
          margin_estimate?: number | null;
          price_usd?: number | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          name?: string;
          description?: string | null;
          language?: LanguageCode;
          status?: string | null;
          source?: string | null;
          score?: number | null;
          margin_estimate?: number | null;
          price_usd?: number | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      content_library: {
        Row: {
          id: string;
          workspace_id: string;
          title: string;
          body: string;
          content_type: ContentType;
          language: LanguageCode;
          tags: string[];
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          title: string;
          body: string;
          content_type: ContentType;
          language?: LanguageCode;
          tags?: string[];
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          title?: string;
          body?: string;
          content_type?: ContentType;
          language?: LanguageCode;
          tags?: string[];
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      posts_scheduled: {
        Row: {
          id: string;
          workspace_id: string;
          platform: PlatformType;
          content_id: string | null;
          scheduled_for: string;
          status: PostStatus;
          published_at: string | null;
          error_message: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          platform: PlatformType;
          content_id?: string | null;
          scheduled_for: string;
          status?: PostStatus;
          published_at?: string | null;
          error_message?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          platform?: PlatformType;
          content_id?: string | null;
          scheduled_for?: string;
          status?: PostStatus;
          published_at?: string | null;
          error_message?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
      leads: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          email: string | null;
          phone: string | null;
          source: string | null;
          stage: LeadStage;
          language: LanguageCode;
          notes: string | null;
          metadata: Json;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          name: string;
          email?: string | null;
          phone?: string | null;
          source?: string | null;
          stage?: LeadStage;
          language?: LanguageCode;
          notes?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          workspace_id?: string;
          name?: string;
          email?: string | null;
          phone?: string | null;
          source?: string | null;
          stage?: LeadStage;
          language?: LanguageCode;
          notes?: string | null;
          metadata?: Json;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

