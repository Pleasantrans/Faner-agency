# 🤖 Guide Enplemantasyon AI Agents

## Apèsi Jeneral

Nan sistèm FANER AGENCY, gen 5 AI Agents ki bezwen enplemante:
1. **StrategistAgent** - Estrateji maketing
2. **ProductHunterAgent** - Rechèch pwodui
3. **ContentFactoryAgent** - Jenere kontni
4. **PublisherAgent** - Pibliye kontni
5. **SalesAgent** - Konvèsyon vant

---

## 🔑 Konfigirasyon OpenAI

### Etap 1: Jwenn API Key
1. Ale nan: https://platform.openai.com/api-keys
2. Konekte oswa kreye kont
3. Klike **"Create new secret key"**
4. Kopye key la (egz: `sk-proj-...`)

### Etap 2: Ajoute nan Environment
Ajoute nan `apps/frontend/.env.local`:

```env
# Egzistan deja
NEXT_PUBLIC_SUPABASE_URL=https://oykmqxbppoelsvvblemp.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=eyJh...
SUPABASE_SERVICE_ROLE_KEY=eyJh...

# NOUVO - Ajoute sa yo
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
```

Ajoute tou nan `shared/.env` (kreye fichye a):

```env
OPENAI_API_KEY=sk-proj-xxxxxxxxxxxxxxxxxx
OPENAI_MODEL=gpt-4-turbo-preview
```

---

## 📦 Enstale Dependencies

```bash
# Nan rasin pwojè a
npm install openai
```

---

## 🎯 Agent 1: ProductHunterAgent

**Fichye**: `shared/ai-tools/agents/ProductHunterAgent.ts`

### Metod ki bezwen enplemante:

#### 1. `scanTikTok(keywords: string[])`
```typescript
async scanTikTok(keywords: string[]): Promise<any[]> {
  // Opsyon 1: Itilize TikTok API (bezwen approval)
  // Opsyon 2: Web scraping (komplèks, kontrè TOS)
  // Opsyon 3: MOCK DATA pou testing
  
  console.log(`[ProductHunter] Scanning TikTok for: ${keywords.join(', ')}`);
  
  // MOCK DATA pou kòmanse
  return keywords.map((keyword, index) => ({
    id: `tiktok_${Date.now()}_${index}`,
    platform: 'tiktok',
    productName: `${keyword} Product`,
    description: `Trending product related to ${keyword}`,
    videoCount: Math.floor(Math.random() * 1000000),
    hashtags: [keyword, `${keyword}trend`, 'viral'],
    estimatedPrice: Math.floor(Math.random() * 100) + 10,
    url: `https://www.tiktok.com/search?q=${encodeURIComponent(keyword)}`,
    trending: Math.random() > 0.5,
  }));
}
```

#### 2. `scanAmazon(category: string)`
```typescript
async scanAmazon(category: string): Promise<any[]> {
  // Opsyon 1: Amazon Product Advertising API (bezwen approval)
  // Opsyon 2: Rainforest API (peye)
  // Opsyon 3: MOCK DATA
  
  console.log(`[ProductHunter] Scanning Amazon category: ${category}`);
  
  // MOCK DATA
  const products = [];
  for (let i = 0; i < 5; i++) {
    products.push({
      id: `amazon_${Date.now()}_${i}`,
      platform: 'amazon',
      productName: `${category} Product ${i + 1}`,
      description: `Top selling ${category} product`,
      price: Math.floor(Math.random() * 200) + 20,
      rating: (Math.random() * 2 + 3).toFixed(1), // 3.0 - 5.0
      reviewCount: Math.floor(Math.random() * 5000),
      category: category,
      url: `https://amazon.com/dp/MOCKID${i}`,
      bestseller: i === 0,
    });
  }
  return products;
}
```

#### 3. `scanGoogleTrends(keywords: string[])`
```typescript
async scanGoogleTrends(keywords: string[]): Promise<any[]> {
  // Opsyon 1: google-trends-api npm package
  // Opsyon 2: Official API (limit)
  // Opsyon 3: MOCK DATA
  
  console.log(`[ProductHunter] Scanning Google Trends for: ${keywords.join(', ')}`);
  
  return keywords.map((keyword) => ({
    id: `trends_${Date.now()}_${keyword}`,
    platform: 'google_trends',
    keyword: keyword,
    trendScore: Math.floor(Math.random() * 100),
    growthRate: `+${Math.floor(Math.random() * 200)}%`,
    region: 'HT', // Haiti
    relatedQueries: [
      `${keyword} prix`,
      `${keyword} acheter`,
      `${keyword} en ligne`,
    ],
    risingTopics: [
      `${keyword} 2025`,
      `meilleur ${keyword}`,
    ],
  }));
}
```

#### 4. `scoreProduct(product: any)`
```typescript
async scoreProduct(product: any): Promise<number> {
  // Kalkile score based on multiple factors
  let score = 50; // Base score
  
  // Factor 1: Platform
  if (product.platform === 'tiktok') {
    score += product.videoCount > 500000 ? 20 : 10;
  } else if (product.platform === 'amazon') {
    score += parseFloat(product.rating) > 4.0 ? 20 : 10;
    score += product.bestseller ? 10 : 0;
  } else if (product.platform === 'google_trends') {
    score += product.trendScore > 70 ? 20 : 10;
  }
  
  // Factor 2: Trending status
  if (product.trending || product.bestseller) {
    score += 10;
  }
  
  // Factor 3: Price range (optimal pou affiliate)
  const price = product.price || product.estimatedPrice || 0;
  if (price >= 20 && price <= 100) {
    score += 10;
  }
  
  return Math.min(100, score); // Max 100
}
```

---

## 🎨 Agent 2: ContentFactoryAgent

**Fichye**: `shared/ai-tools/agents/ContentFactoryAgent.ts`

### Metod ki bezwen enplemante:

#### 1. `generate30DaysContent(params)`
```typescript
import OpenAI from 'openai';

async generate30DaysContent(params: {
  workspaceId: string;
  themes: string[];
  platforms: string[];
  language: string;
}): Promise<any[]> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  
  const { themes, platforms, language } = params;
  
  // Kreye prompt
  const prompt = `
Kreye yon plan kontni pou 30 jou pou yon biznis ki gen tèm sa yo: ${themes.join(', ')}.
Platfòm yo: ${platforms.join(', ')}.
Lang: ${language}.

Pou chak jou, bay:
- Yon tit atrayan
- Yon deskripsyon kout (2-3 fraz)
- 3-5 hashtags
- Tip kontni (imaj, videyo, tekst)
- Melyè lè pou poste

Retounen rezilta a an JSON avèk estrikti sa:
[
  {
    "day": 1,
    "title": "...",
    "description": "...",
    "hashtags": ["#tag1", "#tag2"],
    "contentType": "image",
    "platform": "facebook",
    "bestTime": "18:00"
  }
]
`;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'Ou se yon ekspè nan kreyasyon kontni marketing pou rezo sosyal.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: { type: 'json_object' },
  });
  
  const content = completion.choices[0].message.content;
  const parsed = JSON.parse(content || '{"posts": []}');
  
  return parsed.posts || parsed.content || [];
}
```

#### 2. `generatePost(params)`
```typescript
async generatePost(params: {
  theme: string;
  platform: string;
  tone?: string;
  language: string;
}): Promise<any> {
  const openai = new OpenAI({
    apiKey: process.env.OPENAI_API_KEY,
  });
  
  const { theme, platform, tone = 'professional', language } = params;
  
  const prompt = `
Kreye yon pòs ${platform} sou tèm "${theme}".
Ton: ${tone}
Lang: ${language}

Include:
- Tit
- Kontni prensipal (optimized pou ${platform})
- Call-to-action
- 5 hashtags relevan
- Suggestion imaj/videyo

Retounen JSON:
{
  "title": "...",
  "content": "...",
  "cta": "...",
  "hashtags": ["#1", "#2", ...],
  "mediaType": "image" oswa "video",
  "mediaSuggestion": "..."
}
`;

  const completion = await openai.chat.completions.create({
    model: process.env.OPENAI_MODEL || 'gpt-4-turbo-preview',
    messages: [
      {
        role: 'system',
        content: 'Ou se yon copywriter ekspè pou rezo sosyal.',
      },
      {
        role: 'user',
        content: prompt,
      },
    ],
    response_format: { type: 'json_object' },
  });
  
  return JSON.parse(completion.choices[0].message.content || '{}');
}
```

---

## ⚙️ Lòt Agents (Summary)

### StrategistAgent
**Responsablite**: Kreye estrateji maketing globàl
**Metod**:
- `analyzeMarket()` - Analize mache a
- `createStrategy()` - Kreye estrateji
- `suggestOptimizations()` - Sijere amelyorasyon

### PublisherAgent  
**Responsablite**: Pibliye kontni sou rezo sosyal
**Metod**:
- `publishToFacebook()`
- `publishToInstagram()`
- `publishToTikTok()`
- `schedulePost()`

### SalesAgent
**Responsablite**: Konvèsyon ak vant
**Metod**:
- `analyzeLead()` - Analize yon lead
- `generateFollowUp()` - Kreye follow-up
- `optimizeFunnel()` - Optimize funnel

---

## 🧪 Testing Agents

### Test 1: ProductHunterAgent
```typescript
// Nan terminal oswa test file
const agent = new ProductHunterAgent('HT');

const products = await agent.scanTikTok(['fashion', 'gadgets']);
console.log('Products found:', products.length);

const scored = await Promise.all(
  products.map(p => agent.scoreProduct(p))
);
console.log('Scores:', scored);
```

### Test 2: ContentFactoryAgent
```typescript
const agent = new ContentFactoryAgent('HT');

const content = await agent.generate30DaysContent({
  workspaceId: 'test-123',
  themes: ['fashion', 'lifestyle'],
  platforms: ['facebook', 'instagram'],
  language: 'HT',
});
console.log('Generated posts:', content.length);
```

---

## 📊 Nivo Enplemantasyon

| Agent | Esansyèl | Opsyonèl | Estat |
|---|---|---|---|
| ProductHunterAgent | scanTikTok, scanAmazon, scoreProduct | scanGoogleTrends | ⚠️ TODO |
| ContentFactoryAgent | generatePost, generate30DaysContent | - | ⚠️ TODO |
| PublisherAgent | schedulePost | publishToX | ⏸️ Later |
| StrategistAgent | createStrategy | - | ⏸️ Later |
| SalesAgent | analyzeLead | - | ⏸️ Later |

---

## 🎯 Plan Aksyon Rekòmande

### Semen 1: Foundation
1. ✅ Konfigire OpenAI API
2. ⚠️ Enplemante ProductHunterAgent (MOCK data)
3. ⚠️ Enplemante ContentFactoryAgent (OpenAI)
4. ⚠️ Teste de agents yo

### Semen 2: Integration
1. Konekte agents ak API routes
2. Teste UI integration
3. Fix bugs

### Semen 3: Enhancement
1. Replace MOCK data ak real API calls
2. Optimize prompts
3. Add caching

---

## 💡 Tips & Best Practices

1. **Start Simple**: Kòmanse ak MOCK data, apre sa ajoute real APIs
2. **Error Handling**: Toujou gen fallback behavior
3. **Rate Limiting**: Respekte OpenAI rate limits (3-5 RPM pou free tier)
4. **Cost Control**: Monitor OpenAI usage ($$$)
5. **Testing**: Teste chak agent standalone avan w entegre
6. **Logging**: Log tout request/response pou debugging

---

## 📚 Resources

- OpenAI API Docs: https://platform.openai.com/docs
- TikTok API: https://developers.tiktok.com/
- Amazon API: https://developer.amazonservices.com/
- Google Trends: https://www.npmjs.com/package/google-trends-api

---

**NEXT**: Apre w finalize agents yo, teste end-to-end flow la! 🚀

