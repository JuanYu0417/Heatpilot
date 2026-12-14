// This code was written and improved with AI assistance.

import AsyncStorage from "@react-native-async-storage/async-storage";

// Settings data structure
export interface Settings {
  location: string;
  departureTime: string;
  reminderEnabled: boolean;
  repeatDays: number[];
}

// Default settings
export const defaultSettings: Settings = {
  location: "Oulu",
  departureTime: "07:00",
  reminderEnabled: true,
  repeatDays: [1, 2, 3, 4, 5, 6, 0],
};

// Storage key
const SETTINGS_KEY = "@car_heating_settings";

// Save settings
export const saveSettings = async (
  settings: Settings
): Promise<void> => {
  try {
    const jsonValue = JSON.stringify(settings);

    await AsyncStorage.setItem(
      SETTINGS_KEY,
      jsonValue
    );

    console.log("Settings saved successfully");
  } catch (error) {
    console.error("Error saving settings:", error);
    throw error;
  }
};

// Load settings
export const loadSettings = async (): Promise<Settings> => {
  try {
    const jsonValue = await AsyncStorage.getItem(
      SETTINGS_KEY
    );

    if (jsonValue !== null) {
      return {
        ...defaultSettings,
        ...JSON.parse(jsonValue),
      };
    }

    return defaultSettings;
  } catch (error) {
    console.error("Error loading settings:", error);
    throw error;
  }
};

// Delete saved settings
export const clearSettings = async (): Promise<void> => {
  try {
    await AsyncStorage.removeItem(SETTINGS_KEY);

    console.log("Settings cleared successfully");
  } catch (error) {
    console.error("Error clearing settings:", error);
    throw error;
  }
};