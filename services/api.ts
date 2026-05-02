// services/api.ts

const BASE_URL = "https://soilvision-backend.onrender.com";

export interface SoilData {
  nitrogen: number;
  phosphorus: number;
  potassium: number;
  temperature: number;
  humidity: number;
  ph: number;
  rainfall: number;
  location?: {
    lat: number;
    lng: number;
    name: string;
  };
}

export interface PredictionResponse {
  recommended_crop?: string;
  prediction?: string;
  crop?: string;
  confidence?: number;
  top_predictions?: { crop: string; confidence: number }[];
}

export async function predictSoil(data: SoilData): Promise<PredictionResponse> {
  try {
    console.log("Sending data:", data);

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);

    const response = await fetch(`${BASE_URL}/predict`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body: JSON.stringify(data),
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) {
      const text = await response.text();
      throw new Error(`Server error ${response.status}: ${text}`);
    }

    const result = await response.json();

    console.log("Prediction result:", result);

    return result;
  } catch (error) {
    console.log("API Error:", error);

    return {
      recommended_crop: "Server unavailable",
    };
  }
}
