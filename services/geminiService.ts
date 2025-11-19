import { GoogleGenAI, Type } from "@google/genai";
import { FullAnalysisResult } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

// We will define a robust schema to ensure the "Agents" return structured data suitable for the frontend.
const analysisSchema = {
  type: Type.OBJECT,
  properties: {
    detections: {
      type: Type.ARRAY,
      items: {
        type: Type.OBJECT,
        properties: {
          object: { type: Type.STRING, description: "Name of object detected (e.g. Car, Truck, Bus, Person)" },
          count: { type: Type.INTEGER, description: "How many of this object were found" },
          confidence: { type: Type.NUMBER, description: "Estimated confidence 0-1" },
          type: { type: Type.STRING, enum: ["vehicle", "pedestrian", "infrastructure", "other"] }
        }
      }
    },
    analysis: {
      type: Type.OBJECT,
      properties: {
        totalVehicles: { type: Type.INTEGER },
        pedestrianCount: { type: Type.INTEGER },
        trafficLights: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              state: { type: Type.STRING, enum: ["Red", "Yellow", "Green", "Off"] },
              count: { type: Type.INTEGER }
            }
          },
          description: "Detected traffic lights and their current state"
        },
        congestionLevel: { type: Type.INTEGER, description: "0 to 100 score of congestion" },
        trafficFlowStatus: { type: Type.STRING, enum: ["Free Flow", "Moderate", "Heavy", "Gridlock"] },
        detectedViolations: { 
          type: Type.ARRAY, 
          items: { type: Type.STRING },
          description: "Potential traffic violations (e.g. Jaywalking, Blocking intersection, Running Red Light)"
        }
      }
    },
    report: {
      type: Type.OBJECT,
      properties: {
        summary: { type: Type.STRING, description: "A concise executive summary of the traffic situation." },
        recommendations: {
          type: Type.ARRAY,
          items: { type: Type.STRING },
          description: "Actionable suggestions for traffic optimization."
        },
        priorityScore: { type: Type.INTEGER, description: "1-10 urgency score for intervention." }
      }
    }
  },
  required: ["detections", "analysis", "report"]
};

export const analyzeTrafficImage = async (base64Image: string): Promise<FullAnalysisResult> => {
  const modelId = "gemini-2.5-flash"; // Using Flash for speed/cost efficiency in this "monitoring" context

  try {
    // We simulate the "Multi-Agent" behavior by crafting a prompt that assigns roles.
    const prompt = `
      You are the 'Sentinel' Traffic Monitoring System. You consist of three internal agents. Execute their tasks sequentially and return the final combined JSON.

      **Agent 1: Vision Detector**
      - Scan the image. Identify vehicles (cars, trucks, buses, motorcycles), pedestrians, cyclists, and traffic lights.
      - Crucially, detect the STATE of any traffic lights (Red, Yellow, Green) if visible.
      - Estimate counts for each category.

      **Agent 2: Analysis Agent**
      - Based on the Vision data, calculate the 'Congestion Level' (0-100).
      - Assess traffic flow status (Free Flow, Moderate, Heavy, Gridlock).
      - Check for violations:
        - If traffic light is Red and cars are in the intersection, flag as "Potential Red Light Violation".
        - Check for blocked intersections or pedestrians in unsafe areas.

      **Agent 3: Report Agent**
      - Compile a structured summary including traffic light status.
      - Provide actionable recommendations to improve flow or safety.
      - Assign a Priority Score (1-10) for intervention.
    `;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [
          {
            inlineData: {
              mimeType: "image/png", // Assuming PNG for simplicity, Gemini handles jpeg/png automatically largely
              data: base64Image
            }
          },
          { text: prompt }
        ]
      },
      config: {
        responseMimeType: "application/json",
        responseSchema: analysisSchema,
        temperature: 0.4, // Keep it analytical
      }
    });

    if (!response.text) {
      throw new Error("No response from Gemini");
    }

    const data = JSON.parse(response.text) as FullAnalysisResult;
    return data;

  } catch (error) {
    console.error("Error analyzing traffic:", error);
    throw error;
  }
};