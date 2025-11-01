import { GoogleGenAI, Type } from "@google/genai";
import { TempleRoute, ChatMessage } from '../types';

if (!process.env.API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getTempleRoutes(query: string, language: string): Promise<TempleRoute[]> {
  const model = 'gemini-2.5-flash';
  const languageInstruction = language === 'kn' ? 'Kannada' : 'English';
  
  const response = await ai.models.generateContent({
    model,
    contents: `Based on the user query "${query}", suggest 3-4 distinct temple tourism routes or significant temples in Karnataka. For each, provide a 'name' and a concise 'description' (one or two sentences). You MUST respond in the ${languageInstruction} language.`,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            name: {
              type: Type.STRING,
              description: 'The name of the temple or route.',
            },
            description: {
              type: Type.STRING,
              description: 'A brief, engaging description.',
            },
          },
          required: ['name', 'description'],
        },
      },
    },
  });

  const parsedResponse = JSON.parse(response.text);

  return parsedResponse.map((route: any, index: number) => ({
    ...route,
    image: `https://picsum.photos/seed/${encodeURIComponent(route.name.slice(0, 10))}${index}/600/400`,
  }));
}

export async function getDetailedExplanation(prompt: string, history: ChatMessage[], language: string): Promise<string> {
  const model = 'gemini-2.5-flash';
  const languageInstruction = language === 'kn' ? 'Kannada' : 'English';

  const formattedHistory = history.map(msg => ({
    role: msg.role,
    parts: [{ text: msg.text }]
  }));

  const chat = ai.chats.create({
    model,
    history: formattedHistory,
    config: {
      systemInstruction: `You are a knowledgeable and friendly tour guide for Karnataka temples. You provide detailed, engaging explanations. When you describe a visual aspect, use the format [IMAGE: description of a suitable image] so the app can display a picture. Keep your responses conversational and informative. You MUST respond in the ${languageInstruction} language.`,
    },
  });
  
  const response = await chat.sendMessage({ message: prompt });
  return response.text;
}

export async function getSuggestedQuestion(history: ChatMessage[], topicName: string, language: string): Promise<string> {
  const model = 'gemini-2.5-flash';
  const languageInstruction = language === 'kn' ? 'Kannada' : 'English';

  const conversationSummary = history.map(msg => `${msg.role}: ${msg.text}`).join('\n');

  const response = await ai.models.generateContent({
    model,
    contents: `Based on the following conversation about '${topicName}':\n\n${conversationSummary}\n\nSuggest one interesting and relevant follow-up question a user could ask. The question should be concise and insightful. IMPORTANT: Respond with only the question text, nothing else. Do not add quotes or any other formatting. Respond in the ${languageInstruction} language.`,
  });

  return response.text.trim();
}