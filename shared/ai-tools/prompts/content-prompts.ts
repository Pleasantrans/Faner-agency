/**
 * Content Generation Prompts
 * Optimized prompts for different content types and languages
 */

import type { ContentGenerationParams } from '../config';

export const SYSTEM_PROMPTS = {
  HT: `Ou se yon ekspè nan marketing dijital pou moun ki pale Kreyòl Ayisyen. Ou konprann kilti a, valè yo, ak fason pou w kominike efektivman. Ou kreye kontni ki touche emosyonèlman epi ki angaje odyans lan.`,
  EN: `You are an expert digital marketing content creator. You understand audience psychology, engagement tactics, and how to craft compelling messages that drive action.`,
  ES: `Eres un experto en marketing digital y creación de contenido. Entiendes la psicología de la audiencia, tácticas de engagement y cómo crear mensajes convincentes que impulsen la acción.`,
};

export const PLATFORM_GUIDELINES = {
  facebook: {
    maxLength: 500,
    style: 'conversational, storytelling',
    elements: 'emojis, questions, call-to-action',
  },
  instagram: {
    maxLength: 300,
    style: 'visual, concise, aspirational',
    elements: 'hashtags (5-10), emojis, line breaks',
  },
  tiktok: {
    maxLength: 150,
    style: 'trendy, authentic, entertaining',
    elements: 'hooks, challenges, trending sounds',
  },
  twitter: {
    maxLength: 280,
    style: 'punchy, witty, direct',
    elements: 'hashtags (2-3), mentions, threads',
  },
  linkedin: {
    maxLength: 700,
    style: 'professional, insightful, value-driven',
    elements: 'industry insights, tips, questions',
  },
  whatsapp: {
    maxLength: 200,
    style: 'personal, direct, conversational',
    elements: 'emojis, clear CTA, urgency',
  },
  email: {
    maxLength: 1000,
    style: 'structured, persuasive, benefit-focused',
    elements: 'subject line, preview text, CTA button',
  },
};

export function buildContentPrompt(params: ContentGenerationParams): string {
  const { theme, platform, language, targetAudience, tone, callToAction, maxLength } = params;
  
  const guidelines = PLATFORM_GUIDELINES[platform as keyof typeof PLATFORM_GUIDELINES] || PLATFORM_GUIDELINES.facebook;
  const actualMaxLength = maxLength || guidelines.maxLength;

  let prompt = `Kreye yon ${platform} post sou: "${theme}"\n\n`;

  prompt += `GIDLIN YO:\n`;
  prompt += `- Lang: ${language === 'HT' ? 'Kreyòl Ayisyen' : language === 'EN' ? 'English' : 'Español'}\n`;
  prompt += `- Longueur maximum: ${actualMaxLength} characters\n`;
  prompt += `- Style: ${guidelines.style}\n`;
  prompt += `- Eleman yo: ${guidelines.elements}\n`;

  if (targetAudience) {
    prompt += `- Odyans sib: ${targetAudience}\n`;
  }

  if (tone) {
    prompt += `- Ton: ${tone}\n`;
  }

  if (callToAction) {
    prompt += `- Call-to-action: ${callToAction}\n`;
  }

  prompt += `\nRETOUNE yon JSON avèk fòma sa a:\n`;
  prompt += `{\n`;
  prompt += `  "title": "Tit atiran (opsyonèl pou email/blog)",\n`;
  prompt += `  "content": "Kontni prensipal la",\n`;
  prompt += `  "hashtags": ["#hashtag1", "#hashtag2"],\n`;
  prompt += `  "cta": "Call-to-action final",\n`;
  prompt += `  "hook": "Premye fraz pou kenbe atansyon (pou video)"\n`;
  prompt += `}\n`;

  return prompt;
}

export function build30DaysPrompt(params: {
  themes: string[];
  platforms: string[];
  language: 'HT' | 'EN' | 'ES';
  postsPerDay?: number;
}): string {
  const { themes, platforms, language, postsPerDay = 1 } = params;

  let prompt = `Kreye yon kalandriye kontni pou 30 jou.\n\n`;
  prompt += `TEM YO: ${themes.join(', ')}\n`;
  prompt += `PLATFÒM YO: ${platforms.join(', ')}\n`;
  prompt += `LANG: ${language}\n`;
  prompt += `POST PA JOU: ${postsPerDay}\n\n`;

  prompt += `Pou chak jou, retounen yon JSON ki gen:\n`;
  prompt += `{\n`;
  prompt += `  "day": 1,\n`;
  prompt += `  "date": "2024-01-01",\n`;
  prompt += `  "posts": [\n`;
  prompt += `    {\n`;
  prompt += `      "platform": "facebook",\n`;
  prompt += `      "theme": "tem espesifik",\n`;
  prompt += `      "content": "kontni post la",\n`;
  prompt += `      "hashtags": ["#tag1"],\n`;
  prompt += `      "scheduledTime": "09:00",\n`;
  prompt += `      "notes": "Estrateji oswa ti konsèy"\n`;
  prompt += `    }\n`;
  prompt += `  ]\n`;
  prompt += `}\n\n`;

  prompt += `ENPÒTAN:\n`;
  prompt += `- Varyasyon tematik pou pa repete\n`;
  prompt += `- Adapt kontni pou chak platfòm\n`;
  prompt += `- Respekte longè maksimòm chak platfòm\n`;
  prompt += `- Melanje tip kontni (edikasyon, entertènman, vant)\n`;
  prompt += `- Optimize pou angajman maksimòm\n`;

  return prompt;
}

export function buildEmailPrompt(params: {
  subject: string;
  goal: string;
  targetAudience: string;
  language: 'HT' | 'EN' | 'ES';
}): string {
  const { subject, goal, targetAudience, language } = params;

  let prompt = `Kreye yon email marketing pwofesyonèl.\n\n`;
  prompt += `SIJÈ: ${subject}\n`;
  prompt += `OBJEKTIF: ${goal}\n`;
  prompt += `ODYANS: ${targetAudience}\n`;
  prompt += `LANG: ${language}\n\n`;

  prompt += `Retounen JSON avèk:\n`;
  prompt += `{\n`;
  prompt += `  "subjectLine": "Liy sijè atiran (max 60 chars)",\n`;
  prompt += `  "previewText": "Tèks preview (max 100 chars)",\n`;
  prompt += `  "body": "Kò email la an HTML",\n`;
  prompt += `  "cta": {\n`;
  prompt += `    "text": "Tèks bouton",\n`;
  prompt += `    "url": "{{CTA_URL}}"\n`;
  prompt += `  },\n`;
  prompt += `  "ps": "P.S. message (opsyonèl)"\n`;
  prompt += `}\n`;

  return prompt;
}

