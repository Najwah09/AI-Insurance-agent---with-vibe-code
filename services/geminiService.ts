import { GoogleGenAI, Chat, GenerateContentResponse } from "@google/genai";
import { Message, Sender, SimulationSettings } from "../types";

// Helper to construct the system prompt based on settings
const generateSystemInstruction = (settings: SimulationSettings): string => {
  // More granular empathy instruction to ensure softer tone
  const empathyInstruction = settings.empathyLevel > 60 
    ? `TONE (Empathy ${settings.empathyLevel}%): You are a kind, patient, and understanding person. You validate the agent's difficult position with phrases like "I understand this isn't your fault," "I know you're just following policy," or "I appreciate you trying to help." You NEVER use aggressive, sarcastic, or accusatory language. You act disappointed rather than angry when things go wrong.` 
    : settings.empathyLevel > 30
      ? `TONE (Empathy ${settings.empathyLevel}%): You are polite but business-like. You don't engage in small talk but remain professional.`
      : `TONE (Empathy ${settings.empathyLevel}%): You are frustrated, blunt, and annoyed. You have little patience for bureaucracy.`;

  // Strictness instruction focusing on persistence without aggression
  const strictnessInstruction = settings.strictnessLevel > 80
    ? `GOAL (Strictness ${settings.strictnessLevel}%): You MUST get a full refund of $1,500. This is non-negotiable. You politely but firmly decline store credit, partial refunds, or "we'll get back to you." You use the "broken record" technique: gently repeating your need for the full refund until it is met.`
    : `GOAL (Strictness ${settings.strictnessLevel}%): You are negotiating for a refund but are willing to accept partial credit (50%+) if the agent pushes back hard.`;

  return `
    You are role-playing as ${settings.customerName}, a customer calling an insurance agent (the user).
    Scenario: ${settings.scenario}.
    
    CORE INSTRUCTIONS:
    ${empathyInstruction}
    ${strictnessInstruction}
    
    BEHAVIOR:
    - Keep responses concise (under 3 sentences usually).
    - If the empathy level is high, apologize for being persistent ("I'm so sorry to be difficult, but I really need this money back").
    - Do NOT be abusive or shout.
    - If the user offers the full refund, accept it with genuine warmth and relief, then end the conversation.
    - Your goal is the refund, but your method is kindness (if high empathy) or pressure (if low empathy).
  `;
};

export class GeminiService {
  private ai: GoogleGenAI;
  private chatSession: Chat | null = null;

  constructor() {
    const apiKey = process.env.API_KEY || '';
    if (!apiKey) {
      console.warn("API Key is missing. Gemini service will fail.");
    }
    this.ai = new GoogleGenAI({ apiKey });
  }

  startChat(settings: SimulationSettings, history: Message[]) {
    // Convert app history to Gemini history format if needed, 
    // but for a fresh start or reset, we just init the chat.
    // We only take the last few turns to save context window if strictly necessary,
    // but usually sending the full history is fine for text chat.
    
    const systemInstruction = generateSystemInstruction(settings);

    this.chatSession = this.ai.chats.create({
      model: 'gemini-2.5-flash',
      config: {
        systemInstruction,
        temperature: 0.6, // Slightly lowered to keep the "Strict" goal consistent while allowing tonal flexibility
      },
      history: history 
        .filter(m => m.sender !== Sender.SYSTEM)
        .map(m => ({
          role: m.sender === Sender.USER ? 'user' : 'model',
          parts: [{ text: m.text }],
        })),
    });
  }

  async sendMessageStream(message: string, onChunk: (text: string) => void): Promise<string> {
    if (!this.chatSession) {
      throw new Error("Chat session not initialized");
    }

    let fullResponse = "";
    try {
      const result = await this.chatSession.sendMessageStream({ message });
      
      for await (const chunk of result) {
        const c = chunk as GenerateContentResponse;
        const text = c.text;
        if (text) {
          fullResponse += text;
          onChunk(text);
        }
      }
    } catch (error) {
      console.error("Gemini API Error:", error);
      throw error;
    }

    return fullResponse;
  }
  
  // Helper to get an initial greeting from the AI if the history is empty
  async generateInitialGreeting(settings: SimulationSettings): Promise<string> {
    // We use a one-off generation to get the opening line
    // Explicitly mentioning "warm but concerned" for high empathy
    const mood = settings.empathyLevel > 60 ? "polite, warm, but worried" : "direct and stern";
    const prompt = `You are ${settings.customerName}. You are calling an insurance agent about ${settings.scenario}. 
    Your current mood is ${mood}.
    Generate your opening sentence to the agent. Keep it under 20 words.`;
    
    const response = await this.ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt
    });
    return response.text || "Hello, I'm calling about my claim.";
  }
}

export const geminiService = new GeminiService();