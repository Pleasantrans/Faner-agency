# FANER AGENCY - Architecture Overview

## System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     VERCEL (Frontend)                       │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Next.js 14 App Router                                │  │
│  │  - Pages (HT/EN/ES routing)                           │  │
│  │  - API Routes                                         │  │
│  │  - Middleware (Auth + Locale)                         │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ HTTPS
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    SUPABASE (Backend)                      │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  PostgreSQL Database                                   │  │
│  │  - Multi-tenant tables                                │  │
│  │  - RLS policies                                       │  │
│  │  - Vector embeddings (pgvector)                       │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Edge Functions                                       │  │
│  │  - process-product-scan                              │  │
│  │  - publish-content                                   │  │
│  └──────────────────────────────────────────────────────┘  │
│  ┌──────────────────────────────────────────────────────┐  │
│  │  Auth                                                 │  │
│  │  - Supabase Auth                                     │  │
│  │  - JWT tokens                                        │  │
│  └──────────────────────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────────┘
                            │
                            │ API Calls
                            ▼
┌─────────────────────────────────────────────────────────────┐
│                    EXTERNAL SERVICES                        │
│  - OpenAI (GPT-4, Embeddings)                             │
│  - TikTok API                                              │
│  - X/Twitter API                                          │
│  - YouTube API                                             │
│  - WhatsApp Business API                                   │
│  - Telegram Bot API                                        │
└─────────────────────────────────────────────────────────────┘
```

## Monorepo Structure

```
faner-agency/
├── apps/
│   ├── frontend/          # Next.js frontend
│   └── gateway/           # API Gateway (optional)
├── services/              # Microservices (future)
│   ├── content-ai/
│   ├── product-research/
│   ├── publisher/
│   ├── affiliate-engine/
│   ├── messaging/
│   ├── rag-engine/
│   ├── funnel-builder/
│   └── client-crm/
├── shared/                # Shared code
│   ├── auth/
│   ├── db/
│   ├── memory/
│   ├── utils/
│   └── ai-tools/
├── supabase/
│   ├── migrations/
│   └── functions/
└── docs/
```

## Data Flow

### Content Generation Flow

```
User Request → API Route → ContentFactoryAgent → OpenAI → 
Save to DB → Return to User → Schedule for Publishing
```

### Product Research Flow

```
Cron Trigger → Edge Function → ProductHunterAgent → 
External APIs → Score Products → Save to DB → 
Generate Report → Notify Client
```

### Publishing Flow

```
Cron (15min) → Fetch Scheduled Posts → PublisherAgent → 
Platform APIs → Update Status → Log Results
```

## Security

### Row Level Security (RLS)

- **Super Admin**: Full access to all workspaces
- **Client Owner/User**: Access limited to their workspace
- **Public**: No access to protected data

### Authentication

- Supabase Auth with JWT tokens
- Session management via HTTP-only cookies
- Role-based access control (RBAC)

## Multi-Tenancy

- Each workspace is isolated via `workspace_id`
- RLS policies enforce tenant isolation
- Shared infrastructure, isolated data

## Language Support

- Default: HT (Kreyòl Ayisyen)
- Supported: HT, EN, ES
- URL-based routing: `/ht/...`, `/en/...`, `/es/...`
- i18n system with JSON translation files
- AI agents adapt output to selected language

## Scalability

- **Frontend**: Vercel Edge Network (global CDN)
- **Database**: Supabase (scalable PostgreSQL)
- **Edge Functions**: Deno runtime (fast cold starts)
- **Caching**: Vercel Edge Cache + Supabase caching

## Monitoring

- Vercel Analytics
- Supabase Logs
- Error tracking (Sentry recommended)
- Custom metrics via API routes

