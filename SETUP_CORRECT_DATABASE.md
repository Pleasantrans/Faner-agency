# 🎯 Configuration Database Kòrèk

## ✅ BON PWOJÈ SUPABASE

```
URL: https://ioeyzpgozkuusbrhfpyp.supabase.co
```

---

## 📋 ETAP POU KONFIGIRE

### **Etap 1**: Kreye Schema Database

Nan Supabase Dashboard:
1. Ale nan: https://ioeyzpgozkuusbrhfpyp.supabase.co
2. Klike **"SQL Editor"** (icon Database)
3. Klike **"New query"**

#### Ekzekite Script #1: Clean & Create Schema

Copy/paste script sa a:

```sql
-- ============================================================================
-- FANER AGENCY - Complete Database Setup
-- Project: https://ioeyzpgozkuusbrhfpyp.supabase.co
-- ============================================================================

-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";
CREATE EXTENSION IF NOT EXISTS "vector";

-- ============================================================================
-- CLEAN UP (Drop existing tables if any)
-- ============================================================================

DROP TABLE IF EXISTS public.agent_memory CASCADE;
DROP TABLE IF EXISTS public.transactions CASCADE;
DROP TABLE IF EXISTS public.leads CASCADE;
DROP TABLE IF EXISTS public.pages CASCADE;
DROP TABLE IF EXISTS public.funnels CASCADE;
DROP TABLE IF EXISTS public.posts_scheduled CASCADE;
DROP TABLE IF EXISTS public.content_library CASCADE;
DROP TABLE IF EXISTS public.product_research_reports CASCADE;
DROP TABLE IF EXISTS public.products CASCADE;
DROP TABLE IF EXISTS public.workspaces CASCADE;
DROP TABLE IF EXISTS public.users CASCADE;

-- Drop custom types
DROP TYPE IF EXISTS public.user_role CASCADE;
DROP TYPE IF EXISTS public.language_code CASCADE;
DROP TYPE IF EXISTS public.platform_type CASCADE;
DROP TYPE IF EXISTS public.content_type CASCADE;
DROP TYPE IF EXISTS public.post_status CASCADE;
DROP TYPE IF EXISTS public.funnel_status CASCADE;
DROP TYPE IF EXISTS public.transaction_type CASCADE;
DROP TYPE IF EXISTS public.transaction_status CASCADE;
DROP TYPE IF EXISTS public.lead_status CASCADE;

-- ============================================================================
-- CREATE CUSTOM TYPES
-- ============================================================================

CREATE TYPE public.user_role AS ENUM ('super_admin', 'admin', 'client');
CREATE TYPE public.language_code AS ENUM ('HT', 'EN', 'ES');
CREATE TYPE public.platform_type AS ENUM ('tiktok', 'youtube', 'twitter', 'instagram', 'whatsapp', 'facebook');
CREATE TYPE public.content_type AS ENUM ('video', 'image', 'text', 'carousel');
CREATE TYPE public.post_status AS ENUM ('draft', 'scheduled', 'published', 'failed');
CREATE TYPE public.funnel_status AS ENUM ('active', 'paused', 'archived');
CREATE TYPE public.transaction_type AS ENUM ('subscription', 'one_time', 'affiliate');
CREATE TYPE public.transaction_status AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE public.lead_status AS ENUM ('new', 'contacted', 'qualified', 'converted', 'lost');

-- ============================================================================
-- CREATE TABLES
-- ============================================================================

-- Users table (extends Supabase auth.users)
CREATE TABLE public.users (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    email TEXT NOT NULL UNIQUE,
    full_name TEXT,
    role public.user_role NOT NULL DEFAULT 'client',
    workspace_id UUID,
    language public.language_code DEFAULT 'HT',
    avatar_url TEXT,
    phone TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Workspaces table (multi-tenant)
CREATE TABLE public.workspaces (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    owner_user_id UUID NOT NULL REFERENCES public.users(id) ON DELETE CASCADE,
    subscription_status TEXT DEFAULT 'trial',
    subscription_plan TEXT DEFAULT 'starter',
    language public.language_code DEFAULT 'HT',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add workspace foreign key to users (circular reference, added after workspace creation)
ALTER TABLE public.users 
ADD CONSTRAINT users_workspace_id_fkey 
FOREIGN KEY (workspace_id) REFERENCES public.workspaces(id) ON DELETE SET NULL;

-- Products table
CREATE TABLE public.products (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    price DECIMAL(10,2),
    currency TEXT DEFAULT 'HTG',
    affiliate_link TEXT,
    image_url TEXT,
    category TEXT,
    target_audience TEXT,
    language public.language_code DEFAULT 'HT',
    is_active BOOLEAN DEFAULT true,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Product Research Reports
CREATE TABLE public.product_research_reports (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    platform public.platform_type NOT NULL,
    search_query TEXT,
    findings JSONB,
    trending_score INTEGER,
    recommended BOOLEAN DEFAULT false,
    language public.language_code DEFAULT 'HT',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Content Library
CREATE TABLE public.content_library (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    product_id UUID REFERENCES public.products(id) ON DELETE SET NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    content_type public.content_type NOT NULL,
    platform public.platform_type,
    language public.language_code DEFAULT 'HT',
    ai_generated BOOLEAN DEFAULT true,
    media_urls TEXT[],
    hashtags TEXT[],
    engagement_score INTEGER,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Posts Scheduled
CREATE TABLE public.posts_scheduled (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    content_id UUID REFERENCES public.content_library(id) ON DELETE CASCADE,
    platform public.platform_type NOT NULL,
    scheduled_at TIMESTAMPTZ NOT NULL,
    published_at TIMESTAMPTZ,
    status public.post_status DEFAULT 'scheduled',
    platform_post_id TEXT,
    error_message TEXT,
    engagement_stats JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Funnels
CREATE TABLE public.funnels (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    description TEXT,
    status public.funnel_status DEFAULT 'active',
    language public.language_code DEFAULT 'HT',
    settings JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pages (Landing pages for funnels)
CREATE TABLE public.pages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    funnel_id UUID NOT NULL REFERENCES public.funnels(id) ON DELETE CASCADE,
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    slug TEXT NOT NULL,
    content JSONB,
    language public.language_code DEFAULT 'HT',
    is_published BOOLEAN DEFAULT false,
    view_count INTEGER DEFAULT 0,
    conversion_count INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),
    UNIQUE(workspace_id, slug)
);

-- Leads (CRM)
CREATE TABLE public.leads (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    funnel_id UUID REFERENCES public.funnels(id) ON DELETE SET NULL,
    page_id UUID REFERENCES public.pages(id) ON DELETE SET NULL,
    email TEXT NOT NULL,
    full_name TEXT,
    phone TEXT,
    status public.lead_status DEFAULT 'new',
    source TEXT,
    language public.language_code DEFAULT 'HT',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Transactions
CREATE TABLE public.transactions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    lead_id UUID REFERENCES public.leads(id) ON DELETE SET NULL,
    type public.transaction_type NOT NULL,
    amount DECIMAL(10,2) NOT NULL,
    currency TEXT DEFAULT 'HTG',
    status public.transaction_status DEFAULT 'pending',
    payment_method TEXT,
    payment_provider TEXT,
    provider_transaction_id TEXT,
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Agent Memory (RAG - Vector DB)
CREATE TABLE public.agent_memory (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    workspace_id UUID NOT NULL REFERENCES public.workspaces(id) ON DELETE CASCADE,
    agent_name TEXT NOT NULL,
    content TEXT NOT NULL,
    embedding vector(1536),
    language public.language_code DEFAULT 'HT',
    metadata JSONB DEFAULT '{}',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- CREATE INDEXES
-- ============================================================================

CREATE INDEX idx_users_workspace ON public.users(workspace_id);
CREATE INDEX idx_users_role ON public.users(role);
CREATE INDEX idx_workspaces_owner ON public.workspaces(owner_user_id);
CREATE INDEX idx_products_workspace ON public.products(workspace_id);
CREATE INDEX idx_products_language ON public.products(language);
CREATE INDEX idx_content_workspace ON public.content_library(workspace_id);
CREATE INDEX idx_content_platform ON public.content_library(platform);
CREATE INDEX idx_content_language ON public.content_library(language);
CREATE INDEX idx_posts_workspace ON public.posts_scheduled(workspace_id);
CREATE INDEX idx_posts_status ON public.posts_scheduled(status);
CREATE INDEX idx_posts_scheduled_at ON public.posts_scheduled(scheduled_at);
CREATE INDEX idx_funnels_workspace ON public.funnels(workspace_id);
CREATE INDEX idx_pages_workspace ON public.pages(workspace_id);
CREATE INDEX idx_leads_workspace ON public.leads(workspace_id);
CREATE INDEX idx_leads_status ON public.leads(status);
CREATE INDEX idx_transactions_workspace ON public.transactions(workspace_id);
CREATE INDEX idx_agent_memory_workspace ON public.agent_memory(workspace_id);

-- Vector similarity search index
CREATE INDEX ON public.agent_memory USING ivfflat (embedding vector_cosine_ops);

-- ============================================================================
-- HELPER FUNCTIONS FOR RLS
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_user_workspace_id()
RETURNS UUID AS $$
BEGIN
  RETURN (SELECT workspace_id FROM public.users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE FUNCTION public.is_user_super_admin()
RETURNS BOOLEAN AS $$
BEGIN
  RETURN (SELECT role = 'super_admin' FROM public.users WHERE id = auth.uid());
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ============================================================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.workspaces ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.products ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product_research_reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.content_library ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.posts_scheduled ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.funnels ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.leads ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.agent_memory ENABLE ROW LEVEL SECURITY;

-- Users policies
CREATE POLICY "Super admin can view all users" ON public.users FOR SELECT USING (public.is_user_super_admin());
CREATE POLICY "Users can view own data" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "Users can update own data" ON public.users FOR UPDATE USING (auth.uid() = id);
CREATE POLICY "Allow insert for authenticated users" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);

-- Workspaces policies
CREATE POLICY "Super admin can view all workspaces" ON public.workspaces FOR SELECT USING (public.is_user_super_admin());
CREATE POLICY "Users can view own workspace" ON public.workspaces FOR SELECT USING (id = public.get_user_workspace_id());
CREATE POLICY "Authenticated users can create workspaces" ON public.workspaces FOR INSERT WITH CHECK (auth.uid() IS NOT NULL);
CREATE POLICY "Owners can update their workspace" ON public.workspaces FOR UPDATE USING (owner_user_id = auth.uid());

-- Products policies
CREATE POLICY "Super admin can manage all products" ON public.products FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace products" ON public.products FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace products" ON public.products FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Product Research Reports policies
CREATE POLICY "Super admin full access to reports" ON public.product_research_reports FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace reports" ON public.product_research_reports FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace reports" ON public.product_research_reports FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Content Library policies
CREATE POLICY "Super admin full access to content" ON public.content_library FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace content" ON public.content_library FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace content" ON public.content_library FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Posts Scheduled policies
CREATE POLICY "Super admin full access to posts" ON public.posts_scheduled FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace posts" ON public.posts_scheduled FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace posts" ON public.posts_scheduled FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Funnels policies
CREATE POLICY "Super admin full access to funnels" ON public.funnels FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace funnels" ON public.funnels FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace funnels" ON public.funnels FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Pages policies
CREATE POLICY "Super admin full access to pages" ON public.pages FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace pages" ON public.pages FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace pages" ON public.pages FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Leads policies
CREATE POLICY "Super admin full access to leads" ON public.leads FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace leads" ON public.leads FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace leads" ON public.leads FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Transactions policies
CREATE POLICY "Super admin full access to transactions" ON public.transactions FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace transactions" ON public.transactions FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace transactions" ON public.transactions FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- Agent Memory policies
CREATE POLICY "Super admin full access to memory" ON public.agent_memory FOR ALL USING (public.is_user_super_admin());
CREATE POLICY "Users can view workspace memory" ON public.agent_memory FOR SELECT USING (workspace_id = public.get_user_workspace_id());
CREATE POLICY "Users can manage workspace memory" ON public.agent_memory FOR ALL USING (workspace_id = public.get_user_workspace_id());

-- ============================================================================
-- DONE!
-- ============================================================================

SELECT 'Database schema created successfully!' AS status;
```

**Klike "RUN"** ✅

---

### **Etap 2**: Kreye Super Admin

Apre schema kreye, ekzekite script sa a:

```sql
-- ============================================================================
-- CREATE SUPER ADMIN USER
-- Email: fanerlink@gmail.com
-- ============================================================================

DO $$
DECLARE
  user_id UUID;
  workspace_id UUID;
  user_email TEXT := 'fanerlink@gmail.com';
BEGIN
  -- Get the user ID from auth.users
  SELECT id INTO user_id
  FROM auth.users
  WHERE email = user_email;

  IF user_id IS NULL THEN
    RAISE EXCEPTION 'User % not found in auth.users. Please create the account first via Supabase Auth.', user_email;
  END IF;

  -- Confirm email if not already confirmed
  UPDATE auth.users
  SET email_confirmed_at = COALESCE(email_confirmed_at, NOW())
  WHERE id = user_id;

  -- Check if user already exists in public.users
  IF EXISTS (SELECT 1 FROM public.users WHERE id = user_id) THEN
    -- Update existing user to super_admin
    UPDATE public.users
    SET role = 'super_admin',
        updated_at = NOW()
    WHERE id = user_id;
    
    RAISE NOTICE 'User % updated to super_admin', user_email;
  ELSE
    -- Create workspace first
    INSERT INTO public.workspaces (name, owner_user_id, subscription_status, subscription_plan)
    VALUES ('Faner Agency Admin', user_id, 'active', 'enterprise')
    RETURNING id INTO workspace_id;

    -- Create user with super_admin role
    INSERT INTO public.users (id, email, full_name, role, workspace_id)
    VALUES (
      user_id,
      user_email,
      'Faner Agency Admin',
      'super_admin',
      workspace_id
    );

    RAISE NOTICE 'Super admin user created: %', user_email;
  END IF;

  -- Display result
  SELECT 
    u.id,
    u.email,
    u.full_name,
    u.role,
    w.name as workspace_name,
    u.created_at
  FROM public.users u
  LEFT JOIN public.workspaces w ON u.workspace_id = w.id
  WHERE u.email = user_email;

END $$;

SELECT '✅ Super admin setup complete!' AS status;
```

**Klike "RUN"** ✅

---

## 🎯 APRE SCRIPTS YO

1. **.env.local** deja bon ✅ (li gen keys pou `ioeyzpgozkuu...`)
2. **Redmarre server**: Ctrl+C → `npm run dev`
3. **Refresh Chrome**: Ctrl+Shift+R
4. **Login**: fanerlink@gmail.com

---

**Prete pou ekzekite scripts yo?** 🚀

