import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || '' });

export async function generateSummary(title: string, content: string) {
  if (!process.env.GEMINI_API_KEY) {
    console.warn("GEMINI_API_KEY is missing. Returning placeholder summary.");
    return "Summary generation requires an API key.";
  }

  try {
    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a concise 2-sentence summary for a blog post titled "${title}". Content: ${content.substring(0, 2000)}`,
      config: {
        systemInstruction: "You are a professional blog editor. Provide only the summary text.",
        temperature: 0.7,
      },
    });

    return response.text || "No summary generated.";
  } catch (error) {
    console.error("Error generating summary:", error);
    return "Error generating summary.";
  }
}
