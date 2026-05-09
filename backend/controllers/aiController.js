import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY || '');

export const analyzeSymptoms = async (req, res) => {
  try {
    const { symptoms } = req.body;
    
    if (!symptoms) {
      return res.status(400).json({ error: 'Symptoms are required' });
    }

    if (!process.env.GEMINI_API_KEY) {
      return res.status(500).json({ error: 'Gemini API key is not configured' });
    }

    const model = genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `
      You are an expert medical AI assistant for MediWise Hospital. A patient is describing their symptoms:
      "${symptoms}"

      Provide a brief, compassionate, and professional response. 
      Include:
      1. A very brief acknowledgment of their symptoms.
      2. The most likely potential medical departments they should visit (e.g., Cardiology, Neurology, Medicine).
      3. A disclaimer that this is AI-generated advice and they must consult a doctor for actual diagnosis.

      Keep the response structured and concise. Do not use markdown (like ** or *) as it will be displayed in a simple text chat, or use it sparingly if it's rendered.
    `;

    const result = await model.generateContent(prompt);
    const response = result.response.text();

    res.json({ success: true, advice: response });
  } catch (error) {
    console.error('Error in AI Symptom Checker:', error);
    res.status(500).json({ error: 'Failed to analyze symptoms' });
  }
};
