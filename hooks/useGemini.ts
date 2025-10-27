import { GoogleGenAI, Modality } from "@google/genai";

export const useGemini = () => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

  const generateContent = async (prompt: string) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error generating content:", error);
      throw error;
    }
  };

  const generateImage = async (prompt: string): Promise<string | null> => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          responseModalities: [Modality.IMAGE],
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const base64ImageBytes: string = part.inlineData.data;
          const imageUrl = `data:image/png;base64,${base64ImageBytes}`;
          return imageUrl;
        }
      }
      return null;
    } catch (error) {
      console.error("Error generating image:", error);
      throw error;
    }
  };

  const analyzeDesign = async (prompt: string) => {
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
      });
      return response.text;
    } catch (error) {
      console.error("Error analyzing design:", error);
      throw error;
    }
  };

  const getUpgradeRecommendations = async (installedUpgrades: string[]): Promise<{id: string, name: string}[]> => {
    const prompt = `
      You are an expert mobile OS product manager.
      A virtual smartphone currently has the following features installed: ${installedUpgrades.length > 0 ? installedUpgrades.join(', ') : 'None'}.
      
      Your task is to recommend 10 new and relevant software features that could be added next.
      
      Guidelines:
      - The recommendations should be logical next steps (e.g., if there are no hardware buttons, "Workable Buttons" is a good first step).
      - Do not recommend any features from the installed list: ${installedUpgrades.join(', ')}.
      - Provide the response ONLY as a valid JSON array of objects. Do not include any other text, markdown, or explanations.
      - Each object in the array must have two properties: "id" (a unique string in kebab-case, e.g., "dark-mode-toggle") and "name" (a user-friendly string, e.g., "Dark Mode Toggle").

      Example response format:
      [
        {"id": "home-screen-widgets", "name": "Home Screen Widgets"},
        {"id": "notification-center", "name": "Notification Center"}
      ]
    `;
    
    try {
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
      });

      let jsonString = response.text.trim();
      if (jsonString.startsWith('```json')) {
        jsonString = jsonString.substring(7, jsonString.length - 3).trim();
      } else if (jsonString.startsWith('`')) {
        jsonString = jsonString.substring(1, jsonString.length - 1).trim();
      }
      
      const recommendations = JSON.parse(jsonString);
      return recommendations;

    } catch (error) {
      console.error("Error getting upgrade recommendations:", error);
      throw new Error("Failed to parse AI recommendations.");
    }
  };

  return { generateContent, generateImage, analyzeDesign, getUpgradeRecommendations };
};