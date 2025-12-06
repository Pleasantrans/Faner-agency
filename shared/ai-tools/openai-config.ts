import OpenAI from 'openai';

// Initialize OpenAI client
export const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || '',
});

// Model configurations
export const MODELS = {
  GPT4: 'gpt-4-turbo-preview',
  GPT35: 'gpt-3.5-turbo',
  EMBEDDING: 'text-embedding-3-small',
} as const;

// Generation parameters
export const GENERATION_PARAMS = {
  temperature: 0.7,
  max_tokens: 2000,
  top_p: 1,
  frequency_penalty: 0.3,
  presence_penalty: 0.3,
};

// Language-specific system prompts
export const SYSTEM_PROMPTS = {
  HT: `Ou se yon ekspè nan marketing ak kreyasyon kontni an Kreyòl Ayisyen. Ou konn kiltirè ayisyèn byen epi ou ka ekri kontni ki gen sans pou piblik ayisyen. Ou toujou itilize expresyon natirèl, hashtag apropryekreyòl, epi ton ki enklijif.`,
  
  EN: `You are an expert marketing and content creation specialist. You understand modern social media trends and can create engaging, conversion-focused content. You always write in a natural, authentic voice that resonates with the target audience.`,
  
  ES: `Eres un experto en marketing y creación de contenido. Entiendes las tendencias modernas de las redes sociales y puedes crear contenido atractivo y enfocado en conversiones. Siempre escribes con una voz natural y auténtica que resuena con la audiencia objetivo.`,
};

// Tone modifiers
export const TONE_MODIFIERS = {
  casual: 'friendly, conversational, and relatable',
  professional: 'professional, authoritative, and polished',
  funny: 'humorous, witty, and entertaining',
  inspirational: 'motivational, uplifting, and empowering',
};

// Content type templates
export const CONTENT_TEMPLATES = {
  post: {
    structure: 'Hook → Problem → Solution → CTA',
    length: 'medium (150-300 words)',
    elements: ['emojis', 'hashtags', 'call-to-action'],
  },
  script: {
    structure: '[0-3s] Hook → [4-10s] Problem → [11-25s] Solution → [26-30s] CTA',
    length: 'short (30-60 seconds)',
    elements: ['timestamps', 'scene descriptions', 'dialogue'],
  },
  caption: {
    structure: 'Hook sentence → Value prop → Hashtags',
    length: 'short (50-150 words)',
    elements: ['emojis', '3-5 hashtags', 'CTA'],
  },
  email: {
    structure: 'Subject → Greeting → Problem → Solution → CTA → Signature',
    length: 'medium (200-400 words)',
    elements: ['subject line', 'personalization', 'clear CTA'],
  },
  carousel: {
    structure: 'Cover → Problem → Solution Steps → Benefits → CTA',
    length: 'multiple slides (5-10)',
    elements: ['slide-by-slide breakdown', 'visual cues', 'progression'],
  },
};

