import { GoogleGenAI } from "@google/genai";

// Initialize the client
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Helper to retry an async operation.
 */
async function retryOperation<T>(
  operation: () => Promise<T>,
  retries: number = 3,
  delay: number = 1000
): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (retries <= 0) throw error;
    console.warn(`Retrying Gemini API call... Attempts left: ${retries}. Error:`, error);
    await new Promise((resolve) => setTimeout(resolve, delay));
    return retryOperation(operation, retries - 1, delay * 2); // Exponential backoff
  }
}

/**
 * Transcribes the given audio blob into Persian text using Gemini.
 * @param audioBlob The recorded audio blob (webm/mp4).
 * @returns The transcribed text string.
 */
export const transcribeAudio = async (audioBlob: Blob): Promise<string> => {
  try {
    // Convert Blob to Base64
    const base64Audio = await blobToBase64(audioBlob);
    // Remove the data URL prefix
    const base64Data = base64Audio.split(',')[1];
    const mimeType = audioBlob.type || 'audio/webm';

    const generateContent = async () => {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: {
          parts: [
            {
              text: `You are an expert Persian (Farsi) transcriber. 
              Your task is to transcribe the provided audio accurately into Persian text.
              
              Rules:
              1. Transcribe exactly what is said.
              2. Add proper punctuation (periods, commas, question marks) inferred from intonation.
              3. Convert numbers to Persian digits if appropriate.
              4. Do NOT add any introductory phrases, notes, or translations.
              5. If the audio is silent or unintelligible, return an empty string.
              
              Output only the Persian text.`
            },
            {
              inlineData: {
                mimeType: mimeType,
                data: base64Data
              }
            }
          ]
        }
      });
      return response.text?.trim() || "";
    };

    return await retryOperation(generateContent);

  } catch (error) {
    console.error("Gemini Transcription Error:", error);
    throw error;
  }
};

/**
 * Helper to convert Blob to Base64 string.
 */
const blobToBase64 = (blob: Blob): Promise<string> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const result = reader.result as string;
      resolve(result);
    };
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
};