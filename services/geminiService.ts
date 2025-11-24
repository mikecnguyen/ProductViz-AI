import { GoogleGenAI } from "@google/genai";
import { ImageData } from "../types";

const GEMINI_MODEL = "gemini-2.5-flash-image";

export const generateImage = async (
  sourceImage: ImageData,
  prompt: string
): Promise<string> => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

  // Retry logic for transient 500 errors
  let lastError: any;
  const maxRetries = 4; // Increased retries
  let delay = 2000; // Start with 2 seconds

  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      const response = await ai.models.generateContent({
        model: GEMINI_MODEL,
        contents: {
          parts: [
            {
              inlineData: {
                data: sourceImage.base64,
                mimeType: sourceImage.mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      });

      // Extract image from response
      const parts = response.candidates?.[0]?.content?.parts;
      
      if (!parts) {
        throw new Error("No content returned from Gemini.");
      }

      let base64Image = "";

      for (const part of parts) {
        if (part.inlineData && part.inlineData.data) {
          base64Image = part.inlineData.data;
          break;
        }
      }

      if (!base64Image) {
        // Fallback: Check for text refusal/explanation
        const textPart = parts.find(p => p.text);
        if (textPart) {
          console.warn("Model returned text instead of image:", textPart.text);
          throw new Error(`Model returned text: ${textPart.text.substring(0, 100)}...`);
        }
        throw new Error("No image data found in response.");
      }

      return `data:image/png;base64,${base64Image}`;

    } catch (error: any) {
      console.error(`Gemini Attempt ${attempt + 1} failed:`, error);
      lastError = error;
      
      // Robust check for 500 errors (handling objects, strings, and nested error objects)
      const errorMessage = typeof error === 'string' ? error : (error.message || JSON.stringify(error));
      const isInternalError = 
        errorMessage.includes("500") || 
        errorMessage.includes("Internal") || 
        errorMessage.includes("INTERNAL") ||
        error.status === 500 || 
        error.code === 500 ||
        error?.error?.code === 500;

      if (isInternalError && attempt < maxRetries - 1) {
        console.log(`Retrying in ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
        delay *= 2; // Exponential backoff (2s, 4s, 8s)
        continue;
      }
      
      // If it's not retryable (e.g., 400 Bad Request), break immediately
      break;
    }
  }

  throw lastError;
};