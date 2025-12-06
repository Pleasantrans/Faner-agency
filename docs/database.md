# Database Schema Documentation

## Tables Overview

### Core Tables

#### `workspaces`
Multi-tenant workspaces (clients)

- `id` (UUID, PK)
- `name` (TEXT)
- `default_language` (ENUM: HT, EN, ES)
- `plan_type` (ENUM: free, pro, enterprise)
- `owner_user_id` (UUID, FK → users)
- `status` (ENUM: active, suspended, cancelled)
- `created_at`, `updated_at`

#### `users`
User accounts

- `id` (UUID, PK)
- `email` (TEXT, UNIQUE)
- `password_hash` (TEXT)
- `full_name` (TEXT)
- `role` (ENUM: super_admin, client_owner, client_user)
- `workspace_id` (UUID, FK → workspaces, nullable)
- `preferred_language` (ENUM: HT, EN, ES)
- `is_active` (BOOLEAN)
- `created_at`, `updated_at`

### Content Tables

#### `products`
Researched products

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `name`, `description` (TEXT)
- `language` (ENUM)
- `source` (TEXT: tiktok, amazon, etc.)
- `score` (DECIMAL: 0-100)
- `margin_estimate`, `price_usd` (DECIMAL)
- `metadata` (JSONB)
- `created_at`, `updated_at`

#### `content_library`
Generated content

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `title`, `body` (TEXT)
- `content_type` (ENUM: post, script, carousel, email, video)
- `language` (ENUM)
- `tags` (TEXT[])
- `metadata` (JSONB)
- `created_at`, `updated_at`

#### `posts_scheduled`
Scheduled social media posts

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `platform` (ENUM: tiktok, x, youtube, etc.)
- `content_id` (UUID, FK → content_library)
- `scheduled_for` (TIMESTAMP)
- `status` (ENUM: draft, scheduled, published, failed)
- `published_at` (TIMESTAMP, nullable)
- `error_message` (TEXT, nullable)
- `metadata` (JSONB)
- `created_at`, `updated_at`

### Marketing Tables

#### `funnels`
Sales funnels

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `name` (TEXT)
- `language` (ENUM)
- `status` (TEXT)
- `conversion_goal` (TEXT)
- `metadata` (JSONB)
- `created_at`, `updated_at`

#### `pages`
Landing pages

- `id` (UUID, PK)
- `funnel_id` (UUID, FK → funnels)
- `workspace_id` (UUID, FK → workspaces)
- `path` (TEXT)
- `html` (TEXT)
- `metadata` (JSONB)
- `created_at`, `updated_at`

#### `leads`
Lead management

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `name`, `email`, `phone` (TEXT)
- `source` (TEXT)
- `stage` (ENUM: new, contacted, qualified, converted, lost)
- `language` (ENUM)
- `notes` (TEXT)
- `metadata` (JSONB)
- `created_at`, `updated_at`

### Financial Tables

#### `transactions`
Financial transactions

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `amount` (DECIMAL)
- `currency` (TEXT)
- `type` (ENUM: affiliate_commission, subscription, refund)
- `affiliate_id` (UUID, nullable)
- `status` (ENUM: pending, completed, failed, cancelled)
- `metadata` (JSONB)
- `created_at`, `updated_at`

### AI/Memory Tables

#### `agent_memory`
RAG memory storage

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `agent_name` (TEXT)
- `language` (ENUM)
- `memory_type` (ENUM: short, long)
- `content` (TEXT)
- `embedding` (VECTOR(1536)) - OpenAI ada-002
- `metadata` (JSONB)
- `created_at`

#### `product_research_reports`
Product research reports

- `id` (UUID, PK)
- `workspace_id` (UUID, FK → workspaces)
- `product_id` (UUID, FK → products, nullable)
- `raw_data` (JSONB)
- `summary` (TEXT)
- `language` (ENUM)
- `created_at`

## Indexes

- `workspace_id` on all tenant tables
- `language` on content/memory tables
- `platform` on `posts_scheduled`
- `status` on `posts_scheduled`, `leads`
- `scheduled_for` on `posts_scheduled` (for queue queries)
- Vector similarity index on `agent_memory.embedding`

## Relationships

```
workspaces (1) ──< (N) users
workspaces (1) ──< (N) products
workspaces (1) ──< (N) content_library
workspaces (1) ──< (N) posts_scheduled
workspaces (1) ──< (N) funnels
workspaces (1) ──< (N) leads
workspaces (1) ──< (N) transactions
workspaces (1) ──< (N) agent_memory

content_library (1) ──< (N) posts_scheduled
funnels (1) ──< (N) pages
products (1) ──< (N) product_research_reports
```

## RLS Policies

### Super Admin
- Full SELECT, INSERT, UPDATE, DELETE on all tables

### Client Users
- SELECT, INSERT, UPDATE, DELETE limited to their `workspace_id`
- No access to other workspaces' data

### Public
- No access to protected tables

## Migrations

Run migrations in order:
1. `001_initial_schema.sql` - Creates all tables, indexes, RLS policies

## Backup Strategy

- Daily automated backups via Supabase
- Point-in-time recovery available
- Export important data regularly

