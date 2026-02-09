import { GoogleGenerativeAI } from '@google/generative-ai';

// Access your API key as a server-only environment variable
const getGeminiApiKey = () => {
  const apiKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY;
  if (!apiKey) {
    console.error("Error: NEXT_PUBLIC_GEMINI_API_KEY is missing from environment variables.");
    throw new Error('NEXT_PUBLIC_GEMINI_API_KEY is not set in environment variables.');
  }
  return apiKey;
};

// Initialize the Google Generative AI client
const genAI = new GoogleGenerativeAI(getGeminiApiKey());

// Export the genAI instance to be used throughout the application
export { genAI };
