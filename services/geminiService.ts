
import { GoogleGenAI, Type } from "@google/genai";
import { GeminiResponse } from "../types";

const SYSTEM_INSTRUCTION = `
You are a professional medical data analyst. 
Given an English medical text, perform the following:
1. Translate it into Korean naturally.
2. Provide a concise summary of the content in Korean.
3. Extract key keywords used for diagnosis (in Korean).
4. Identify the likely diagnosis or primary condition (in Korean).

You must return the response in valid JSON format matching this schema:
{
  "translation": "string",
  "summary": "string",
  "keywords": ["string", "string", ...],
  "diagnosis": "string"
}
`;

export const processMedicalRecord = async (text: string): Promise<GeminiResponse> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: text,
    config: {
      systemInstruction: SYSTEM_INSTRUCTION,
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          translation: { type: Type.STRING, description: "Full Korean translation" },
          summary: { type: Type.STRING, description: "Brief summary in Korean" },
          keywords: { 
            type: Type.ARRAY, 
            items: { type: Type.STRING }, 
            description: "Diagnostic keywords" 
          },
          diagnosis: { type: Type.STRING, description: "Diagnosed condition" }
        },
        required: ["translation", "summary", "keywords", "diagnosis"]
      }
    }
  });

  try {
    return JSON.parse(response.text || "{}") as GeminiResponse;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw new Error("데이터 처리 중 오류가 발생했습니다.");
  }
};
