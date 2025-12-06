-- ===================================================================
-- FANER AGENCY - Nettoyage Complet et Recréation
-- Ce script efface TOUT et recrée la base de données
-- ⚠️ ATTENTION: Toutes les données seront perdues!
-- ===================================================================

-- ===================================================================
-- ÉTAPE 1: NETTOYAGE COMPLET
-- ===================================================================

-- Supprimer toutes les politiques RLS
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT schemaname, tablename, policyname 
        FROM pg_policies 
        WHERE schemaname = 'public'
    ) LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON %I.%I CASCADE', 
            r.policyname, r.schemaname, r.tablename);
    END LOOP;
END $$;

-- Supprimer tous les triggers
DO $$ 
DECLARE
    r RECORD;
BEGIN
    FOR r IN (
        SELECT trigger_schema, trigger_name, event_object_table
        FROM information_schema.triggers
        WHERE trigger_schema = 'public'
    ) LOOP
        EXECUTE format('DROP TRIGGER IF EXISTS %I ON %I.%I CASCADE', 
            r.trigger_name, r.trigger_schema, r.event_object_table);
    END LOOP;
END $$;

-- Supprimer toutes les fonctions custom
DROP FUNCTION IF EXISTS auth.workspace_id() CASCADE;
DROP FUNCTION IF EXISTS auth.is_super_admin() CASCADE;
DROP FUNCTION IF EXISTS public.get_user_workspace_id() CASCADE;
DROP FUNCTION IF EXISTS public.is_user_super_admin() CASCADE;

-- Supprimer la fonction de mise à jour
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;

-- Supprimer toutes les tables (dans l'ordre inverse des dépendances)
DROP TABLE IF EXISTS agent_memory CASCADE;
DROP TABLE IF EXISTS transactions CASCADE;
DROP TABLE IF EXISTS leads CASCADE;
DROP TABLE IF EXISTS pages CASCADE;
DROP TABLE IF EXISTS funnels CASCADE;
DROP TABLE IF EXISTS posts_scheduled CASCADE;
DROP TABLE IF EXISTS content_library CASCADE;
DROP TABLE IF EXISTS product_research_reports CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS users CASCADE;
DROP TABLE IF EXISTS workspaces CASCADE;

-- Supprimer tous les types ENUM
DROP TYPE IF EXISTS user_role CASCADE;
DROP TYPE IF EXISTS workspace_status CASCADE;
DROP TYPE IF EXISTS plan_type CASCADE;
DROP TYPE IF EXISTS language_code CASCADE;
DROP TYPE IF EXISTS content_type CASCADE;
DROP TYPE IF EXISTS platform_type CASCADE;
DROP TYPE IF EXISTS post_status CASCADE;
DROP TYPE IF EXISTS lead_stage CASCADE;
DROP TYPE IF EXISTS transaction_type CASCADE;
DROP TYPE IF EXISTS transaction_status CASCADE;
DROP TYPE IF EXISTS memory_type CASCADE;

-- ===================================================================
-- ÉTAPE 2: RECRÉATION DU SCHÉMA
-- ===================================================================

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Enable pgcrypto for password hashing
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Enable pgvector for vector embeddings (for RAG)
CREATE EXTENSION IF NOT EXISTS "vector";

-- ===================================================================
-- ENUMS
-- ===================================================================

CREATE TYPE user_role AS ENUM ('super_admin', 'client_owner', 'client_user');
CREATE TYPE workspace_status AS ENUM ('active', 'suspended', 'cancelled');
CREATE TYPE plan_type AS ENUM ('free', 'pro', 'enterprise');
CREATE TYPE language_code AS ENUM ('HT', 'EN', 'ES');
CREATE TYPE content_type AS ENUM ('post', 'script', 'carousel', 'email', 'video');
CREATE TYPE platform_type AS ENUM ('tiktok', 'x', 'youtube', 'instagram', 'telegram', 'whatsapp', 'facebook');
CREATE TYPE post_status AS ENUM ('draft', 'scheduled', 'published', 'failed');
CREATE TYPE lead_stage AS ENUM ('new', 'contacted', 'qualified', 'converted', 'lost');
CREATE TYPE transaction_type AS ENUM ('affiliate_commission', 'subscription', 'refund');
CREATE TYPE transaction_status AS ENUM ('pending', 'completed', 'failed', 'cancelled');
CREATE TYPE memory_type AS ENUM ('short', 'long');

-- ===================================================================
-- TABLES
-- ===================================================================

-- Workspaces (Tenants)
CREATE TABLE workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    default_language language_code NOT NULL DEFAULT 'HT',
    plan_type plan_type NOT NULL DEFAULT 'free',
    owner_user_id UUID,
    status workspace_status NOT NULL DEFAULT 'active',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Users
CREATE TABLE users (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT,
    full_name TEXT NOT NULL,
    role user_role NOT NULL DEFAULT 'client_user',
    workspace_id UUID REFERENCES workspaces(id) ON DELETE SET NULL,
    preferred_language language_code NOT NULL DEFAULT 'HT',
    is_active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Add foreign key constraint after users table exists
ALTER TABLE workspaces ADD CONSTRAINT fk_workspace_owner 
    FOREIGN KEY (owner_user_id) REFERENCES users(id) ON DELETE SET NULL;

-- Products
CREATE TABLE products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    language language_code NOT NULL DEFAULT 'HT',
    status TEXT DEFAULT 'active',
    source TEXT,
    score DECIMAL(5,2),
    margin_estimate DECIMAL(10,2),
    price_usd DECIMAL(10,2),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Product Research Reports
CREATE TABLE product_research_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    product_id UUID REFERENCES products(id) ON DELETE SET NULL,
    raw_data JSONB DEFAULT '{}',
    summary TEXT,
    language language_code NOT NULL DEFAULT 'HT',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content Library
CREATE TABLE content_library (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    title TEXT NOT NULL,
    body TEXT NOT NULL,
    content_type content_type NOT NULL,
    language language_code NOT NULL DEFAULT 'HT',
    tags TEXT[] DEFAULT '{}',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Scheduled Posts
CREATE TABLE posts_scheduled (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    platform platform_type NOT NULL,
    content_id UUID REFERENCES content_library(id) ON DELETE SET NULL,
    scheduled_for TIMESTAMP WITH TIME ZONE NOT NULL,
    status post_status NOT NULL DEFAULT 'draft',
    published_at TIMESTAMP WITH TIME ZONE,
    error_message TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Funnels
CREATE TABLE funnels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    language language_code NOT NULL DEFAULT 'HT',
    status TEXT DEFAULT 'draft',
    conversion_goal TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Pages (Landing Pages)
CREATE TABLE pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    funnel_id UUID REFERENCES funnels(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    path TEXT NOT NULL,
    html TEXT NOT NULL,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Leads
CREATE TABLE leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    email TEXT,
    phone TEXT,
    source TEXT,
    stage lead_stage NOT NULL DEFAULT 'new',
    language language_code NOT NULL DEFAULT 'HT',
    notes TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions
CREATE TABLE transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT NOT NULL DEFAULT 'USD',
    type transaction_type NOT NULL,
    affiliate_id UUID,
    status transaction_status NOT NULL DEFAULT 'pending',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Agent Memory (RAG)
CREATE TABLE agent_memory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES workspaces(id) ON DELETE CASCADE,
    agent_name TEXT NOT NULL,
    language language_code NOT NULL DEFAULT 'HT',
    memory_type memory_type NOT NULL DEFAULT 'short',
    content TEXT NOT NULL,
    embedding VECTOR(1536),
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- ===================================================================
-- INDEXES
-- ===================================================================

CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_workspace_id ON users(workspace_id);
CREATE INDEX idx_users_role ON users(role);

CREATE INDEX idx_products_workspace_id ON products(workspace_id);
CREATE INDEX idx_products_language ON products(language);
CREATE INDEX idx_products_source ON products(source);

CREATE INDEX idx_content_library_workspace_id ON content_library(workspace_id);
CREATE INDEX idx_content_library_language ON content_library(language);
CREATE INDEX idx_content_library_type ON content_library(content_type);

CREATE INDEX idx_posts_scheduled_workspace_id ON posts_scheduled(workspace_id);
CREATE INDEX idx_posts_scheduled_platform ON posts_scheduled(platform);
CREATE INDEX idx_posts_scheduled_status ON posts_scheduled(status);
CREATE INDEX idx_posts_scheduled_scheduled_for ON posts_scheduled(scheduled_for);

CREATE INDEX idx_leads_workspace_id ON leads(workspace_id);
CREATE INDEX idx_leads_stage ON leads(stage);
CREATE INDEX idx_leads_language ON leads(language);

CREATE INDEX idx_agent_memory_workspace_id ON agent_memory(workspace_id);
CREATE INDEX idx_agent_memory_agent_name ON agent_memory(agent_name);
CREATE INDEX idx_agent_memory_language ON agent_memory(language);

-- ===================================================================
-- ROW LEVEL SECURITY (RLS)
-- ===================================================================

-- Enable RLS on all tables
ALTER TABLE workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE product_research_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE content_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE posts_scheduled ENABLE ROW LEVEL SECURITY;
ALTER TABLE funnels ENABLE ROW LEVEL SECURITY;
ALTER TABLE pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE agent_memory ENABLE ROW LEVEL SECURITY;

-- ===================================================================
-- RLS HELPER FUNCTIONS
-- ===================================================================

-- Helper function to get user's workspace_id
CREATE OR REPLACE FUNCTION public.get_user_workspace_id()
RETURNS UUID AS $$
    SELECT workspace_id FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- Helper function to check if user is super_admin
CREATE OR REPLACE FUNCTION public.is_user_super_admin()
RETURNS BOOLEAN AS $$
    SELECT role = 'super_admin' FROM public.users WHERE id = auth.uid();
$$ LANGUAGE sql SECURITY DEFINER;

-- ===================================================================
-- RLS POLICIES
-- ===================================================================

-- Workspaces Policies
CREATE POLICY "Super admins can view all workspaces"
    ON workspaces FOR SELECT
    USING (public.is_user_super_admin());

CREATE POLICY "Users can view their own workspace"
    ON workspaces FOR SELECT
    USING (id = public.get_user_workspace_id());

CREATE POLICY "Super admins can insert workspaces"
    ON workspaces FOR INSERT
    WITH CHECK (public.is_user_super_admin());

CREATE POLICY "Super admins can update all workspaces"
    ON workspaces FOR UPDATE
    USING (public.is_user_super_admin());

-- Users Policies
CREATE POLICY "Super admins can view all users"
    ON users FOR SELECT
    USING (public.is_user_super_admin());

CREATE POLICY "Users can view users in their workspace"
    ON users FOR SELECT
    USING (workspace_id = public.get_user_workspace_id() OR id = auth.uid());

CREATE POLICY "Users can update their own profile"
    ON users FOR UPDATE
    USING (id = auth.uid());

-- Products Policies
CREATE POLICY "Super admins can manage all products"
    ON products FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage products in their workspace"
    ON products FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Product Research Reports Policies
CREATE POLICY "Super admins can manage all reports"
    ON product_research_reports FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage reports in their workspace"
    ON product_research_reports FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Content Library Policies
CREATE POLICY "Super admins can manage all content"
    ON content_library FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage content in their workspace"
    ON content_library FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Scheduled Posts Policies
CREATE POLICY "Super admins can manage all posts"
    ON posts_scheduled FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage posts in their workspace"
    ON posts_scheduled FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Funnels Policies
CREATE POLICY "Super admins can manage all funnels"
    ON funnels FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage funnels in their workspace"
    ON funnels FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Pages Policies
CREATE POLICY "Super admins can manage all pages"
    ON pages FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage pages in their workspace"
    ON pages FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Leads Policies
CREATE POLICY "Super admins can manage all leads"
    ON leads FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage leads in their workspace"
    ON leads FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- Transactions Policies
CREATE POLICY "Super admins can manage all transactions"
    ON transactions FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can view transactions in their workspace"
    ON transactions FOR SELECT
    USING (workspace_id = public.get_user_workspace_id());

-- Agent Memory Policies
CREATE POLICY "Super admins can manage all memory"
    ON agent_memory FOR ALL
    USING (public.is_user_super_admin());

CREATE POLICY "Users can manage memory in their workspace"
    ON agent_memory FOR ALL
    USING (workspace_id = public.get_user_workspace_id());

-- ===================================================================
-- TRIGGERS
-- ===================================================================

-- Update updated_at timestamp function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER update_workspaces_updated_at BEFORE UPDATE ON workspaces
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_products_updated_at BEFORE UPDATE ON products
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_content_library_updated_at BEFORE UPDATE ON content_library
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_posts_scheduled_updated_at BEFORE UPDATE ON posts_scheduled
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_funnels_updated_at BEFORE UPDATE ON funnels
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_pages_updated_at BEFORE UPDATE ON pages
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_leads_updated_at BEFORE UPDATE ON leads
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_transactions_updated_at BEFORE UPDATE ON transactions
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- ===================================================================
-- FIN - Base de données recréée avec succès!
-- ===================================================================

-- Message de confirmation
DO $$
BEGIN
    RAISE NOTICE '✅ Base de données nettoyée et recréée avec succès!';
    RAISE NOTICE '📋 Prochaine étape: Créez votre super admin';
    RAISE NOTICE '📝 Consultez scripts/create-super-admin.sql';
END $$;

