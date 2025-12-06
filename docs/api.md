# API Documentation

## Authentication

All API routes (except public auth routes) require authentication via Supabase session.

## Content AI

### Generate Post

**POST** `/api/content-ai/generate-post`

Request body:
```json
{
  "theme": "Product launch",
  "platform": "tiktok",
  "targetAudience": "Young adults",
  "callToAction": "Visit our website",
  "language": "HT"
}
```

Response:
```json
{
  "success": true,
  "content": {
    "id": "uuid",
    "title": "Post title",
    "body": "Post content...",
    "contentType": "post",
    "language": "HT",
    "tags": ["tag1", "tag2"],
    "metadata": {...}
  }
}
```

### Generate 30 Days Content

**POST** `/api/content-ai/generate-30-days`

Request body:
```json
{
  "themes": ["Theme 1", "Theme 2"],
  "platforms": ["tiktok", "x", "instagram"],
  "language": "HT"
}
```

Response:
```json
{
  "success": true,
  "count": 30,
  "items": [...]
}
```

## Product Research

### Scan Products

**POST** `/api/product-research/scan`

Request body:
```json
{
  "source": "tiktok",
  "keywords": ["keyword1", "keyword2"],
  "category": "electronics",
  "language": "HT"
}
```

Response:
```json
{
  "success": true,
  "products": [...],
  "report": {
    "id": "uuid",
    "summary": "Report summary..."
  }
}
```

## Publisher

### Schedule Post

**POST** `/api/publisher/schedule`

Request body:
```json
{
  "contentId": "uuid",
  "platform": "tiktok",
  "scheduledFor": "2024-01-15T10:00:00Z"
}
```

Response:
```json
{
  "success": true,
  "post": {
    "id": "uuid",
    "status": "scheduled",
    "scheduled_for": "2024-01-15T10:00:00Z"
  }
}
```

## Affiliate

### Create Affiliate Link

**POST** `/api/affiliate/create-link`

Request body:
```json
{
  "productUrl": "https://example.com/product",
  "productName": "Product Name"
}
```

Response:
```json
{
  "success": true,
  "affiliateLink": "https://app.com/a/uuid",
  "affiliateId": "uuid"
}
```

## Leads

### Create Lead

**POST** `/api/leads/create`

Request body:
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "phone": "+1234567890",
  "source": "website",
  "language": "HT"
}
```

Response:
```json
{
  "success": true,
  "lead": {
    "id": "uuid",
    "name": "John Doe",
    "stage": "new",
    ...
  }
}
```

## Cron Jobs

### Publish Content Queue

**GET** `/api/cron/publish-content`

Headers:
```
Authorization: Bearer CRON_SECRET
```

Response:
```json
{
  "success": true,
  "published": 5,
  "failed": 0,
  "total": 5
}
```

