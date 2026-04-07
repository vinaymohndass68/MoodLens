
import { GoogleGenAI } from "@google/genai";
import { Emotion, AppContext } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

export async function getEmpatheticSuggestion(emotion: Emotion, context: AppContext, subContext?: string): Promise<string> {
  const model = "gemini-2.5-flash";
  
  let contextDescription = context as string;
  if (subContext) {
    contextDescription = `${context} (${subContext})`;
  }

  const prompt = `Given the person's detected mood is "${emotion}", and the specific context is "${contextDescription}", provide one short, actionable, empathetic communication suggestion for me (the user) to help de-escalate or respond appropriately. The suggestion should be concise, practical, and start directly with the suggestion itself without any preamble.`;

  try {
    const response = await ai.models.generateContent({
      model: model,
      contents: prompt,
    });
    
    return response.text.trim();
  } catch (error) {
    console.error("Error fetching suggestion from Gemini:", error);
    return "Could not generate a suggestion at this time. Please check your connection or API key.";
  }
}
