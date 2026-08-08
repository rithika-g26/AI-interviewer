import { GoogleGenAI } from '@google/genai';

let genAIClient: GoogleGenAI | null = null;

export function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'MY_GEMINI_API_KEY') {
    return null;
  }
  if (!genAIClient) {
    genAIClient = new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return genAIClient;
}

export async function generateContentWithFallback(prompt: string, systemInstruction?: string): Promise<string> {
  const client = getGeminiClient();
  if (!client) {
    console.warn('[Gemini Service] GEMINI_API_KEY not set or placeholder used. Using fallback heuristic engine.');
    return '';
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        temperature: 0.7,
      },
    });
    return response.text || '';
  } catch (error) {
    console.error('[Gemini Service Error]', error);
    return '';
  }
}

export async function generateJSONWithFallback<T>(prompt: string, systemInstruction?: string): Promise<T | null> {
  const client = getGeminiClient();
  if (!client) {
    return null;
  }

  try {
    const response = await client.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction: systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.4,
      },
    });

    const text = response.text;
    if (!text) return null;
    
    // Clean up markdown code blocks if present
    const cleanedText = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(cleanedText) as T;
  } catch (error) {
    console.error('[Gemini JSON Generation Error]', error);
    return null;
  }
}
