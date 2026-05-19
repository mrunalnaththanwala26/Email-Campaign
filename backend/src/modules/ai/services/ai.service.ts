import OpenAI from 'openai';
import { config } from '../../../config';
import { ApiError } from '../../../utils/ApiError';

export class AiService {
  private client(): OpenAI {
    if (!config.openaiApiKey) throw ApiError.badRequest('OpenAI is not configured');
    return new OpenAI({ apiKey: config.openaiApiKey });
  }

  async generateEmail(prompt: string, tone?: string): Promise<{ subject: string; body: string }> {
    const openai = this.client();
    const completion = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [
        {
          role: 'system',
          content:
            'You write concise marketing emails. Respond with JSON only: {"subject":"...","body":"..."} where body is HTML fragments or plain text paragraphs.',
        },
        {
          role: 'user',
          content: `${tone ? `Tone: ${tone}. ` : ''}${prompt}`,
        },
      ],
      temperature: 0.7,
    });

    const raw = completion.choices[0]?.message?.content?.trim() ?? '';
    try {
      const parsed = JSON.parse(raw) as { subject: string; body: string };
      if (!parsed.subject || !parsed.body) throw new Error('invalid');
      return parsed;
    } catch {
      return {
        subject: 'Generated subject',
        body: `<p>${raw.replace(/</g, '&lt;')}</p>`,
      };
    }
  }
}
