# Deployment Guide

## Prerequisites

- Vercel account
- Supabase project
- OpenAI API key
- Social media API keys (TikTok, X, YouTube, etc.)

## Step 1: Supabase Setup

1. Create a new Supabase project
2. Run migrations:
   ```bash
   supabase db push
   ```
3. Enable required extensions:
   ```sql
   CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
   CREATE EXTENSION IF NOT EXISTS "pgcrypto";
   ```
4. Deploy Edge Functions:
   ```bash
   supabase functions deploy process-product-scan
   supabase functions deploy publish-content
   ```

## Step 2: Environment Variables

### Vercel Environment Variables

Set these in Vercel dashboard:

```
# Supabase
NEXT_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# OpenAI
OPENAI_API_KEY=your-openai-key

# Vector DB (if using external service)
VECTOR_DB_API_KEY=your-vector-db-key
VECTOR_DB_URL=your-vector-db-url

# Social Media APIs
TIKTOK_API_KEY=your-tiktok-key
TWITTER_API_KEY=your-twitter-key
TWITTER_API_SECRET=your-twitter-secret
YOUTUBE_API_KEY=your-youtube-key

# WhatsApp Business API
WHATSAPP_API_KEY=your-whatsapp-key
WHATSAPP_PHONE_NUMBER_ID=your-phone-id

# Default Language
NEXT_PUBLIC_DEFAULT_LANGUAGE=HT

# App URL
NEXT_PUBLIC_APP_URL=https://your-app.vercel.app

# Cron Secret
CRON_SECRET=your-random-secret
```

### Supabase Environment Variables

Set in Supabase dashboard → Edge Functions → Secrets:

```
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
OPENAI_API_KEY=your-openai-key
```

## Step 3: Vercel Deployment

1. Connect your GitHub repository to Vercel
2. Configure build settings:
   - Framework: Next.js
   - Root Directory: `apps/frontend`
   - Build Command: `npm run build`
   - Output Directory: `.next`
3. Set all environment variables
4. Deploy

## Step 4: Database Setup

1. Run initial migration:
   ```bash
   psql -h your-db-host -U postgres -d postgres -f supabase/migrations/001_initial_schema.sql
   ```

2. Create super admin user:
   ```sql
   INSERT INTO users (email, full_name, role, preferred_language)
   VALUES ('admin@faner.agency', 'Super Admin', 'super_admin', 'HT');
   ```

## Step 5: Configure Cron Jobs

### Vercel Cron

Cron jobs are configured in `vercel.json`. Ensure `CRON_SECRET` is set.

### Supabase Cron (Alternative)

```sql
-- Enable pg_cron
CREATE EXTENSION IF NOT EXISTS pg_cron;

-- Schedule product scan
SELECT cron.schedule(
  'product-scan-daily',
  '0 2 * * *',
  $$
  SELECT net.http_post(
    url := 'https://your-project.supabase.co/functions/v1/process-product-scan',
    headers := '{"Authorization": "Bearer YOUR_ANON_KEY"}'::jsonb
  );
  $$
);
```

## Step 6: Monitoring

### Vercel Analytics

Enable in Vercel dashboard for performance monitoring.

### Supabase Logs

Monitor Edge Functions in Supabase dashboard → Edge Functions → Logs.

### Application Logs

Use a logging service like:
- Logtail
- Datadog
- Sentry

## Step 7: Testing

1. Test authentication flow
2. Test content generation
3. Test product research
4. Test publishing queue
5. Test cron jobs

## Troubleshooting

### Database Connection Issues

- Verify Supabase URL and keys
- Check RLS policies
- Verify user permissions

### API Route Errors

- Check environment variables
- Verify authentication
- Check Supabase logs

### Cron Job Failures

- Verify `CRON_SECRET` matches
- Check Vercel cron logs
- Verify function endpoints

## Production Checklist

- [ ] All environment variables set
- [ ] Database migrations applied
- [ ] RLS policies active
- [ ] Edge functions deployed
- [ ] Cron jobs configured
- [ ] Monitoring enabled
- [ ] Error tracking configured
- [ ] Backup strategy in place
- [ ] SSL certificates valid
- [ ] Domain configured

