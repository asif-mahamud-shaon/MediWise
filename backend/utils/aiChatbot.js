import { GoogleGenerativeAI } from '@google/generative-ai';

class MedicalAIChatbot {
  constructor() {
    this.genAI = new GoogleGenerativeAI(process.env.PRESCRIPTION_GEMINI_API_KEY || process.env.GEMINI_API_KEY || '');
  }

  async generatePrescription(problem) {
    if (!process.env.PRESCRIPTION_GEMINI_API_KEY && !process.env.GEMINI_API_KEY) {
      throw new Error('Gemini API key is not configured in backend/.env');
    }

    const model = this.genAI.getGenerativeModel({ model: 'gemini-flash-latest' });

    const prompt = `
      You are an expert AI medical assistant for doctors at MediWise Hospital.
      Based on the following patient symptoms/problem: "${problem}"
      
      Provide a highly accurate, professional medical suggestion for a prescription.
      Format the response strictly as a JSON object with the following keys:
      {
        "diagnosis": "String (Most likely clinical diagnosis)",
        "medicines": ["Array of Strings (Medicine name with dosage and frequency, e.g., 'Paracetamol 500mg - 1+0+1 (After meal)')"],
        "tests": ["Array of Strings (Recommended medical tests or investigations)"],
        "rules": ["Array of Strings (Dietary or lifestyle rules/advice)"],
        "instructions": "String (General instructions and follow-up advice)"
      }
      
      Ensure the medicines and tests are clinically appropriate, modern, and accurate for the symptoms provided. 
      Do NOT include markdown formatting or backticks around the JSON. Output ONLY the raw JSON object.
    `;

    try {
      const result = await model.generateContent(prompt);
      let responseText = result.response.text().trim();
      
      // Clean up markdown formatting if Gemini includes it
      if (responseText.startsWith('\`\`\`json')) {
        responseText = responseText.substring(7, responseText.length - 3).trim();
      } else if (responseText.startsWith('\`\`\`')) {
        responseText = responseText.substring(3, responseText.length - 3).trim();
      }

      const parsedResponse = JSON.parse(responseText);
      return parsedResponse;
    } catch (error) {
      console.error('Gemini API Error in Prescription Generation:', error);
      
      // Fallback in case of Gemini parsing or API failure
      return {
        diagnosis: "System Error or Unclear Symptoms",
        medicines: ["Please review symptoms and prescribe manually"],
        tests: ["Consultation Recommended"],
        rules: ["Maintain healthy diet"],
        instructions: "AI service temporarily unavailable. Please proceed with manual prescription."
      };
    }
  }
}

export default MedicalAIChatbot;
