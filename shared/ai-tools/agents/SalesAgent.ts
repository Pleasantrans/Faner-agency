/**
 * SalesAgent / WhatsAppAgent - Sales & Lead Management Agent
 * Manages conversations with leads via WhatsApp
 */

import OpenAI from 'openai';
import { LanguageCode, LeadStage } from '../../db/types';

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

interface ConversationMessage {
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

interface LeadConversation {
  leadId: string;
  messages: ConversationMessage[];
  stage: LeadStage;
  language: LanguageCode;
}

export class SalesAgent {
  private language: LanguageCode;
  private systemPrompt: string;

  constructor(language: LanguageCode = 'HT') {
    this.language = language;
    this.systemPrompt = this.buildSystemPrompt();
  }

  private buildSystemPrompt(): string {
    const prompts = {
      HT: `Ou se yon ajan vant pwofesyonèl ki kominike via WhatsApp. Wòl ou se:
- Reponn kesyon kliyan yo
- Fè suiv (follow-up) ak leads
- Konvèti leads an kliyan
- Sèvi ak ton amikal ak pwofesyonèl
- Adapte ak lang Kreyòl Ayisyen

Pa janm fòse vann. Fòk ou ede kliyan an jwenn solisyon ki adapte ak bezwen yo.`,
      EN: `You are a professional sales agent communicating via WhatsApp. Your role is to:
- Answer customer questions
- Follow up with leads
- Convert leads into customers
- Use friendly and professional tone
- Adapt to English language

Never force sales. You must help the customer find solutions that fit their needs.`,
      ES: `Eres un agente de ventas profesional que se comunica vía WhatsApp. Tu rol es:
- Responder preguntas de clientes
- Hacer seguimiento con leads
- Convertir leads en clientes
- Usar un tono amigable y profesional
- Adaptarse al idioma español

Nunca fuerces las ventas. Debes ayudar al cliente a encontrar soluciones que se adapten a sus necesidades.`,
    };

    return prompts[this.language] || prompts['HT'];
  }

  /**
   * Generate response to lead message
   */
  async generateResponse(params: {
    conversation: LeadConversation;
    leadContext?: {
      name: string;
      source: string;
      previousInteractions?: number;
    };
  }): Promise<string> {
    const contextPrompt = `Kontèks lead:
- Non: ${params.leadContext?.name || 'Inkoni'}
- Sous: ${params.leadContext?.source || 'Inkoni'}
- Etap: ${params.conversation.stage}
- Istwa konvèsasyon: ${params.conversation.messages.length} mesaj

Dènye mesaj kliyan an: ${params.conversation.messages[params.conversation.messages.length - 1]?.content || ''}

Kreye yon repons apwopriye ki:
- Reponn kesyon an
- Avanse konvèsasyon an
- Adapte ak etap lead la`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: contextPrompt },
      ],
      temperature: 0.7,
    });

    return completion.choices[0].message.content || '';
  }

  /**
   * Generate follow-up message
   */
  async generateFollowUp(params: {
    leadId: string;
    daysSinceLastContact: number;
    stage: LeadStage;
  }): Promise<string> {
    const prompt = `Kreye yon mesaj suiv pou yon lead:
- Dènye kontak: ${params.daysSinceLastContact} jou de sa
- Etap: ${params.stage}

Mesaj la dwe:
- Amikal
- Pa agresif
- Ofri valè
- Avanse etap la si posib`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.7,
    });

    return completion.choices[0].message.content || '';
  }

  /**
   * Determine next stage for lead
   */
  async determineNextStage(params: {
    conversation: LeadConversation;
    leadResponses: {
      interested: boolean;
      budget?: number;
      timeline?: string;
      objections?: string[];
    };
  }): Promise<LeadStage> {
    const prompt = `Analize konvèsasyon sa a epi detèmine pwochen etap pou lead la:
- Etap aktyèl: ${params.conversation.stage}
- Entère: ${params.leadResponses.interested ? 'Wi' : 'Non'}
- Budget: ${params.leadResponses.budget || 'Pa spesifye'}
- Timeline: ${params.leadResponses.timeline || 'Pa spesifye'}
- Objeksyon: ${params.leadResponses.objections?.join(', ') || 'Pa gen'}

Retounen yon sèl etap: new, contacted, qualified, converted, oswa lost`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: prompt },
      ],
      response_format: { type: 'json_object' },
      temperature: 0.3,
    });

    const data = JSON.parse(completion.choices[0].message.content || '{}');
    return (data.stage as LeadStage) || params.conversation.stage;
  }

  /**
   * Generate notes for lead
   */
  async generateNotes(params: {
    conversation: LeadConversation;
    keyPoints: string[];
  }): Promise<string> {
    const prompt = `Kreye nòt pwofesyonèl pou yon lead:
- Pwen kle: ${params.keyPoints.join(', ')}
- Etap: ${params.conversation.stage}

Nòt yo dwe:
- Klè ak konplè
- Itil pou suiv
- Idantifye opòtinite`;

    const completion = await openai.chat.completions.create({
      model: 'gpt-4-turbo-preview',
      messages: [
        { role: 'system', content: this.systemPrompt },
        { role: 'user', content: prompt },
      ],
      temperature: 0.5,
    });

    return completion.choices[0].message.content || '';
  }
}

