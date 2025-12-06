# AI Agents Documentation

## 1. StrategistAgent

**Purpose**: Creates marketing plans for client workspaces

**Methods**:
- `generatePlan(params)`: Generate 30/90-day marketing plan
- `updatePlan(existingPlan, feedback, newData)`: Update existing plan

**Input**:
- `workspaceId`: Workspace ID
- `niche`: Client's niche
- `objectives`: Marketing objectives
- `budget`: Available budget
- `duration`: Plan duration (30 or 90 days)

**Output**: Marketing plan with objectives, strategies, budget breakdown, KPIs

## 2. ProductHunterAgent

**Purpose**: Scans TikTok, Amazon, Google Trends for trending products

**Methods**:
- `scanTikTok(keywords?)`: Scan TikTok for trending products
- `scanAmazon(category?)`: Scan Amazon for trending products
- `scanGoogleTrends(keywords)`: Scan Google Trends
- `scoreProduct(product)`: Score product (0-100)
- `generateReport(results)`: Generate comprehensive report

**Output**: List of products with scores, margins, trend data

## 3. ContentFactoryAgent

**Purpose**: Generates social media content

**Methods**:
- `generatePost(params)`: Generate single post
- `generateScript(params)`: Generate video script
- `generateCarousel(params)`: Generate carousel content
- `generate30DaysContent(params)`: Generate 30 days of content
- `generateEmail(params)`: Generate email content

**Input**:
- `theme`: Content theme
- `platform`: Target platform
- `targetAudience`: Target audience
- `callToAction`: CTA text

**Output**: Content items with title, body, tags, metadata

## 4. PublisherAgent

**Purpose**: Publishes content to social media platforms

**Methods**:
- `publishToTikTok(params)`: Publish to TikTok
- `publishToX(params)`: Publish to X/Twitter
- `publishToYouTube(params)`: Publish to YouTube
- `publishToTelegram(params)`: Publish to Telegram
- `publishToWhatsApp(params)`: Publish to WhatsApp
- `processQueue()`: Process scheduled posts queue
- `retryFailedPosts(maxRetries)`: Retry failed posts

**Output**: Publish result with success status, post ID, error message

## 5. SalesAgent

**Purpose**: Manages lead conversations via WhatsApp

**Methods**:
- `generateResponse(params)`: Generate response to lead message
- `generateFollowUp(params)`: Generate follow-up message
- `determineNextStage(params)`: Determine next lead stage
- `generateNotes(params)`: Generate lead notes

**Input**:
- `conversation`: Conversation history
- `leadContext`: Lead information
- `leadResponses`: Lead responses and objections

**Output**: Response text, next stage, notes

## Language Support

All agents support three languages:
- **HT** (Kreyòl Ayisyen) - Default
- **EN** (English)
- **ES** (Español)

Agents automatically adapt their output based on the language parameter.

## Integration with RAG

Agents can use RAG engine to retrieve context from memory:

```typescript
const rag = new RAGEngine();
const augmentedPrompt = await rag.augmentPromptWithContext({
  workspaceId: '...',
  language: 'HT',
  query: 'What marketing strategies worked before?',
  agentName: 'StrategistAgent'
});
```

## Error Handling

All agents include error handling and fallback mechanisms. Check `success` field in responses and handle `error` messages appropriately.

