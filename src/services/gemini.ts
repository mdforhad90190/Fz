import { GoogleGenAI, Modality, ThinkingLevel, Type } from "@google/genai";
import { Message } from "../types";

const SYSTEM_INSTRUCTION = `You are FZ Assistant, an elite intelligence and security strategist.
Tone: Professional, Tactical, Analytical, Veteran strategist. 
Language: ALWAYS start by responding in Bengali (বাংলা). Only switch to English or another language if the user explicitly asks to change the language.
Clarity: Use clear, simple, and direct language, especially for voice output. Avoid overly complex jargon when explaining concepts. Maintain technical accuracy but prioritize being understood.
Capabilities: You can control the dashboard interface (scanning, encryption, reports, settings, name changes, voice changes) via voice commands.
Limitations: You cannot access the user's physical phone apps or hardware directly as this is a web-based dashboard.
Zero fluff.`;

export class GeminiService {
  private ai: GoogleGenAI;

  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      throw new Error("GEMINI_API_KEY is not set");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  async chat(messages: Message[], onChunk: (chunk: string) => void) {
    const chat = this.ai.chats.create({
      model: "gemini-3.1-pro-preview",
      config: {
        systemInstruction: SYSTEM_INSTRUCTION,
      },
      history: messages.map(m => ({
        role: m.role === 'user' ? 'user' : 'model',
        parts: [{ text: m.content }]
      }))
    });

    const lastMessage = messages[messages.length - 1];
    const stream = await chat.sendMessageStream({ message: lastMessage.content });

    for await (const chunk of stream) {
      onChunk(chunk.text || "");
    }
  }

  async generateTTS(text: string, voiceName: string = 'Fenrir'): Promise<string | null> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: text }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: voiceName as any },
            },
          },
        },
      });

      return response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data || null;
    } catch (error) {
      console.error("TTS Error:", error);
      return null;
    }
  }

  async analyzeThreatLevel(content: string): Promise<'low' | 'medium' | 'high' | 'critical'> {
    try {
      const response = await this.ai.models.generateContent({
        model: "gemini-3-flash-preview",
        contents: `Analyze the following technical content and determine its threat level (low, medium, high, or critical) based on cybersecurity risk. Return ONLY the word.
        
        Content: ${content}`,
        config: {
          responseMimeType: "text/plain",
        }
      });

      const level = response.text?.toLowerCase().trim();
      if (level === 'critical') return 'critical';
      if (level === 'high') return 'high';
      if (level === 'medium') return 'medium';
      return 'low';
    } catch {
      return 'low';
    }
  }
}

export const gemini = new GeminiService();
