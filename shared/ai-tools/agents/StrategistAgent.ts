/**
 * StrategistAgent - Marketing Strategy Planning Agent
 * Creates 30/90-day marketing plans for client workspaces
 */

import OpenAI from 'openai';
import { LanguageCode } from '../../db/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface MarketingPlan {
  duration: number; // days
  objectives: string[];
  strategies: {
    week: number;
    focus: string;
    actions: string[];
    contentThemes: string[];
  }[];
  budget: {
    total: number;
    breakdown: Record<string, number>;
  };
  kpis: {
    metric: string;
    target: number;
    measurement: string;
  }[];
}

export class StrategistAgent {
  private language: LanguageCode;
  private systemPrompt: string;

  constructor(language: LanguageCode = 'HT') {
    this.language = language;
    this.systemPrompt = this.buildSystemPrompt();
  }

  private buildSystemPrompt(): string {
    const prompts = {
      HT: `Ou se yon ekspè nan estrateji maketing. Wòl ou se kreye plan maketing detaye pou ajans kliyan yo.

Kreye plan ki:
- Adapte ak niche kliyan an
- Gen objektif klè ak mezirab
- Gen aksyon konkè pou chak semèn
- Konsidere budget disponib
- Adapte ak lang Kreyòl Ayisyen

Plan ou dwe genyen:
- Objektif prensipal yo
- Estrateji pou chak semèn
- Tèm kontni pou chak semèn
- Budget estimasyon
- KPIs pou suiv pèfòmans`,
      EN: `You are a marketing strategy expert. Your role is to create detailed marketing plans for client agencies.

Create plans that:
- Are adapted to the client's niche
- Have clear and measurable objectives
- Have concrete actions for each week
- Consider available budget
- Are adapted to English language

Your plan should include:
- Main objectives
- Strategies for each week
- Content themes for each week
- Budget estimation
- KPIs to track performance`,
      ES: `Eres un experto en estrategia de marketing. Tu rol es crear planes de marketing detallados para agencias de clientes.

Crea planes que:
- Se adapten al nicho del cliente
- Tengan objetivos claros y medibles
- Tengan acciones concretas para cada semana
- Consideren el presupuesto disponible
- Se adapten al idioma español

Tu plan debe incluir:
- Objetivos principales
- Estrategias para cada semana
- Temas de contenido para cada semana
- Estimación de presupuesto
- KPIs para rastrear el rendimiento`,
    };

    return prompts[this.language] || prompts['HT'];
  }

  async generatePlan(params: {
    workspaceId: string;
    niche: string;
    objectives: string[];
    budget: number;
    duration: number; // 30 or 90 days
  }): Promise<MarketingPlan> {
    const userPrompt = `Kreye yon plan maketing ${params.duration} jou pou:
- Niche: ${params.niche}
- Objektif: ${params.objectives.join(', ')}
- Budget: $${params.budget}

Retounen yon plan detaye nan fòma JSON.`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    const plan = JSON.parse(completion.choices[0].message.content || '{}') as MarketingPlan;
    return plan;
  }

  async updatePlan(
    existingPlan: MarketingPlan,
    feedback: string,
    newData?: { budget?: number; objectives?: string[] }
  ): Promise<MarketingPlan> {
    const userPrompt = `Mizajou plan maketing sa a selon feedback: "${feedback}"
${newData ? `Nouvo done: ${JSON.stringify(newData)}` : ''}

Plan egziste: ${JSON.stringify(existingPlan)}`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: userPrompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.7,
    });

    return JSON.parse(completion.choices[0].message.content || '{}') as MarketingPlan;
  }
}

