// Shared Gemini helper. Import this only from server code

import { GoogleGenAI } from "@google/genai";
import "server-only";

// https://ai.google.dev/gemini-api/docs/pricing
export const GEMINI_MODEL = "gemini-3.5-flash-lite";

let client: GoogleGenAI | null = null;

// Create the client the first time we need it, then reuse it.
function getClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set.");
  client ??= new GoogleGenAI({ apiKey });
  return client;
}

// Send a prompt and get plain text back.
// Returns null if anything goes wrong, so callers can show a friendly message.
export async function generateText(prompt: string): Promise<string | null> {
  try {
    const response = await getClient().models.generateContent({
      model: GEMINI_MODEL,
      contents: prompt,
    });
    const text = response.text?.trim();
    return text ? text : null;
  } catch (error) {
    console.error("Gemini request failed:", error);
    return null;
  }
}
