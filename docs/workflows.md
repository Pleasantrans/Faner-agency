# Automated Workflows

## Workflow 1: Auto Product Hunting (Daily)

**Schedule**: Runs daily at 2:00 AM UTC

**Process**:
1. Trigger Supabase Edge Function `process-product-scan`
2. For each active workspace:
   - Call `ProductHunterAgent.scanTikTok()`
   - Call `ProductHunterAgent.scanAmazon()`
   - Call `ProductHunterAgent.scanGoogleTrends()`
3. Score all products using `ProductHunterAgent.scoreProduct()`
4. Save products to `products` table
5. Generate report using `ProductHunterAgent.generateReport()`
6. Save report to `product_research_reports` table
7. Notify client via WhatsApp/Email in their preferred language

**Configuration**:
- Set up Supabase cron job or use Vercel cron
- Configure notification templates per language

## Workflow 2: Auto Content Creation (Weekly)

**Schedule**: Runs weekly on Monday at 9:00 AM UTC

**Process**:
1. For each active workspace:
   - Get marketing plan from `agent_memory` (via RAG)
   - Extract content themes for the week
   - Call `ContentFactoryAgent.generate30DaysContent()`
   - Save all content to `content_library`
   - Auto-schedule posts for the week in `posts_scheduled`
2. Notify client of new content generated

**Configuration**:
- Adjust frequency per workspace plan (free: monthly, pro: weekly, enterprise: daily)

## Workflow 3: Auto Affiliate Engine

**Schedule**: Runs daily at 10:00 AM UTC

**Process**:
1. Scan for new affiliate programs
2. For each new program:
   - Create landing page via `funnel-builder` service
   - Generate promotional content via `ContentFactoryAgent`
   - Create affiliate links
   - Schedule promotional posts
3. Track affiliate performance

## Workflow 4: Auto Client Onboarding

**Trigger**: New workspace created

**Process**:
1. Create workspace (already done in registration)
2. Set default language from registration
3. Call `StrategistAgent.generatePlan()` for initial marketing plan
4. Save plan to `agent_memory` via RAG engine
5. Call `ContentFactoryAgent.generate30DaysContent()` for initial content
6. Save content to `content_library`
7. Schedule first week of posts
8. Send welcome email/WhatsApp in client's language

## Workflow 5: Auto Publishing Queue

**Schedule**: Runs every 15 minutes

**Process**:
1. Trigger Supabase Edge Function `publish-content`
2. Fetch posts from `posts_scheduled` where:
   - `status = 'scheduled'`
   - `scheduled_for <= NOW()`
3. For each post:
   - Call `PublisherAgent.publishTo[platform]()`
   - Update status to `'published'` or `'failed'`
   - Log result
4. Retry failed posts (max 3 retries)

## Workflow 6: Lead Follow-up Automation

**Schedule**: Runs daily at 11:00 AM UTC

**Process**:
1. Fetch leads from `leads` table where:
   - `stage != 'converted'` AND `stage != 'lost'`
   - Last contact > 3 days ago
2. For each lead:
   - Call `SalesAgent.generateFollowUp()`
   - Send via WhatsApp
   - Update lead notes
   - Determine next stage via `SalesAgent.determineNextStage()`
   - Update lead stage

## Workflow 7: Memory Cleanup

**Schedule**: Runs weekly on Sunday at 3:00 AM UTC

**Process**:
1. For each workspace:
   - Call `RAGEngine.cleanupOldMemories()` for `short` type (>30 days)
   - Call `RAGEngine.cleanupOldMemories()` for `long` type (>365 days)
2. Archive important memories before deletion

## Implementation Notes

### Supabase Cron Jobs

Use Supabase's `pg_cron` extension:

```sql
-- Product scan daily
SELECT cron.schedule(
  'product-scan-daily',
  '0 2 * * *',
  $$ SELECT net.http_post(...) $$
);

-- Content creation weekly
SELECT cron.schedule(
  'content-creation-weekly',
  '0 9 * * 1',
  $$ SELECT net.http_post(...) $$
);
```

### Vercel Cron Jobs

Create `vercel.json`:

```json
{
  "crons": [
    {
      "path": "/api/cron/publish-content",
      "schedule": "*/15 * * * *"
    }
  ]
}
```

