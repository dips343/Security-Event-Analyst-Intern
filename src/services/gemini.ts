import { GoogleGenAI } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

export async function analyzeIncident(incident: any, relatedEvents: any[]) {
  const model = "gemini-3-flash-preview";
  const prompt = `
    As a Senior SOC Analyst, analyze the following security incident and its related events.
    Provide a concise summary, potential impact, and recommended remediation steps.
    
    Incident: ${incident.title}
    Description: ${incident.description}
    Risk Level: ${incident.riskScore}
    
    Related Events:
    ${relatedEvents.map(e => `- [${e.timestamp}] ${e.category}: ${e.action} (${e.status}) - ${e.details}`).join('\n')}
    
    Format the output as:
    ### Analysis
    ...
    ### Impact
    ...
    ### Remediation
    ...
  `;

  try {
    const response = await ai.models.generateContent({
      model,
      contents: [{ parts: [{ text: prompt }] }],
    });
    return response.text;
  } catch (error) {
    console.error("AI Analysis failed:", error);
    return "AI analysis unavailable at this time.";
  }
}
