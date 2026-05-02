import AsyncStorage from "@react-native-async-storage/async-storage";

const HISTORY_KEY = "soil_predictions";

export interface PredictionHistory {
  crop: string;
  soilData?: any;
  confidence?: number;
  date: string;
}

// SAVE PREDICTION
export const savePrediction = async (prediction: any) => {
  try {
    const existing = await AsyncStorage.getItem(HISTORY_KEY);

    let history: PredictionHistory[] = [];

    if (existing) {
      try {
        history = JSON.parse(existing);
      } catch {
        history = [];
      }
    }

    const newEntry: PredictionHistory = {
      crop: prediction.crop,
      soilData: prediction.soilData || null,
      confidence: prediction.confidence || null,
      date: new Date().toLocaleString(),
    };

    // Prevent duplicate consecutive entries
    if (history.length > 0 && history[0].crop === newEntry.crop) {
      history[0] = newEntry;
    } else {
      history.unshift(newEntry);
    }

    // Keep only last 20 records
    history = history.slice(0, 20);

    await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));

    console.log("Prediction saved successfully:", newEntry.crop);
  } catch (error) {
    console.log("Save history error:", error);
  }
};

// GET HISTORY
export const getHistory = async (): Promise<PredictionHistory[]> => {
  try {
    const data = await AsyncStorage.getItem(HISTORY_KEY);

    if (!data) return [];

    const parsed = JSON.parse(data);

    // Validate and ensure each entry has required fields
    return parsed.filter((item: any) => item && item.crop);
  } catch (error) {
    console.log("Get history error:", error);
    return [];
  }
};

// CLEAR HISTORY
export const clearHistory = async () => {
  try {
    await AsyncStorage.removeItem(HISTORY_KEY);
    console.log("History cleared successfully");
  } catch (error) {
    console.log("Clear history error:", error);
  }
};

// DELETE SINGLE PREDICTION
export const deletePrediction = async (index: number) => {
  try {
    const history = await getHistory();
    if (index >= 0 && index < history.length) {
      history.splice(index, 1);
      await AsyncStorage.setItem(HISTORY_KEY, JSON.stringify(history));
      console.log("Prediction deleted successfully");
    }
  } catch (error) {
    console.log("Delete prediction error:", error);
  }
};

// GET PREDICTION COUNT
export const getPredictionCount = async (): Promise<number> => {
  try {
    const history = await getHistory();
    return history.length;
  } catch (error) {
    console.log("Get prediction count error:", error);
    return 0;
  }
};
