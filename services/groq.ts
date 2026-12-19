import { Groq } from 'groq-sdk';
import type { AIService, ChatMessage } from '../types';

let groq: Groq;

const GROQ_MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

export const groqService: AIService = {
  name: 'Groq',
  async *chat(messages: ChatMessage[], tools?: any[]) {
    if (!groq) {
      groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
    }

    let lastError: any;
    for (const model of GROQ_MODELS) {
      try {
        const options: any = {
          messages,
          model,
          temperature: 0.5,
          stream: true,
        };

        if (tools && tools.length > 0) {
          options.tools = tools;
        }

        const stream = await groq.chat.completions.create(options);

        for await (const chunk of stream) {
          yield {
            content: chunk.choices[0]?.delta?.content || "",
            tool_calls: chunk.choices[0]?.delta?.tool_calls
          };
        }
        return;
      } catch (err) {
        console.error(`[Groq] Fallo en modelo ${model}:`, err);
        lastError = err;
      }
    }

    throw lastError || new Error("Todos los modelos de Groq fallaron");
  }
};
