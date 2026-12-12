import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Switch,
  Alert,
} from "react-native";

import {
  saveSettings as saveSettingsToStorage,
  loadSettings,
} from "../services/storageService";

interface Settings {
  location: string;
  departureTime: string;
  reminderEnabled: boolean;
  repeatDays: number[];
}

const weekDays = [
  { id: 1, label: "Mon" },
  { id: 2, label: "Tue" },
  { id: 3, label: "Wed" },
  { id: 4, label: "Thu" },
  { id: 5, label: "Fri" },
  { id: 6, label: "Sat" },
  { id: 0, label: "Sun" },
];

const SettingsScreen = () => {
  const [location, setLocation] = useState("Oulu");
  const [departureTime, setDepartureTime] = useState("07:00");

  const [reminderEnabled, setReminderEnabled] = useState(true);

  const [repeatDays, setRepeatDays] = useState<number[]>([
    1, 2, 3, 4, 5, 6, 0,
  ]);

  useEffect(() => {
  const fetchSettings = async () => {
    try {
      const settings = await loadSettings();

      setLocation(settings.location);
      setDepartureTime(settings.departureTime);
      setReminderEnabled(settings.reminderEnabled);
      setRepeatDays(settings.repeatDays);
    } catch (error) {
      console.error("Failed to load settings:", error);

      Alert.alert(
        "Error",
        "Unable to load saved settings."
      );
    }
  };

   fetchSettings();
   }, []);

  const toggleDay = (day: number) => {
    setRepeatDays((previous) =>
      previous.includes(day)
        ? previous.filter((item) => item !== day)
        : [...previous, day]
    );
  };

  const validateTime = (time: string) => {
    const regex = /^([01]\d|2[0-3]):[0-5]\d$/;
    return regex.test(time);
  };

  const saveSettings = async () => {
  if (!location.trim()) {
    Alert.alert(
      "Invalid Location",
      "Please enter a city."
    );
    return;
  }

  if (!validateTime(departureTime)) {
    Alert.alert(
      "Invalid Time",
      "Please enter time in HH:MM format."
    );
    return;
  }

  if (reminderEnabled && repeatDays.length === 0) {
    Alert.alert(
      "No Days Selected",
      "Please select at least one day."
    );
    return;
  }

  const settings: Settings = {
    location: location.trim(),
    departureTime,
    reminderEnabled,
    repeatDays,
  };

  try {
    await saveSettingsToStorage(settings);

    Alert.alert(
      "Success",
      "Settings saved successfully!"
    );
  } catch (error) {
    console.error("Failed to save settings:", error);

    Alert.alert(
      "Error",
      "Failed to save settings."
    );
  }
};

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={styles.title}>Settings</Text>

      {/* Location */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Location</Text>

        <Text style={styles.label}>City</Text>

        <TextInput
          style={styles.input}
          value={location}
          onChangeText={setLocation}
          placeholder="Enter city"
          autoCapitalize="words"
        />
      </View>

      {/* Departure Time */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Heating Schedule</Text>

        <Text style={styles.label}>Departure Time</Text>

        <TextInput
          style={styles.input}
          value={departureTime}
          onChangeText={setDepartureTime}
          placeholder="07:00"
          keyboardType="numbers-and-punctuation"
          maxLength={5}
        />

        <Text style={styles.hint}>
          The app will calculate when to start heating based on
          the weather forecast.
        </Text>
      </View>

      {/* Repeat Days */}
      <View style={styles.card}>
        <Text style={styles.sectionTitle}>Repeat Days</Text>

        <View style={styles.daysContainer}>
          {weekDays.map((day) => {
            const selected = repeatDays.includes(day.id);

            return (
              <TouchableOpacity
                key={day.id}
                style={[
                  styles.dayButton,
                  selected && styles.selectedDay,
                ]}
                onPress={() => toggleDay(day.id)}
              >
                <Text
                  style={[
                    styles.dayText,
                    selected && styles.selectedDayText,
                  ]}
                >
                  {day.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </View>

      {/* Reminder */}
      <View style={styles.card}>
        <View style={styles.switchRow}>
          <View style={styles.switchText}>
            <Text style={styles.sectionTitle}>
              Heating Reminder
            </Text>

            <Text style={styles.hint}>
              Receive a notification when it is time to start
              heating your car.
            </Text>
          </View>

          <Switch
            value={reminderEnabled}
            onValueChange={setReminderEnabled}
            trackColor={{
              false: "#D1D5DB",
              true: "#93C5FD",
            }}
            thumbColor={
              reminderEnabled ? "#2563EB" : "#F3F4F6"
            }
          />
        </View>
      </View>

      {/* Save */}
      <TouchableOpacity
        style={styles.saveButton}
        onPress={saveSettings}
      >
        <Text style={styles.saveButtonText}>Save Settings</Text>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F5F7FA",
  },

  content: {
    padding: 20,
    paddingBottom: 40,
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#1F2937",
    marginTop: 30,
    marginBottom: 20,
    textAlign: "center",
  },

  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
  },

  sectionTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
    marginBottom: 12,
  },

  label: {
    fontSize: 14,
    color: "#4B5563",
    marginBottom: 8,
  },

  input: {
    borderWidth: 1,
    borderColor: "#D1D5DB",
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    backgroundColor: "#FFFFFF",
    marginBottom: 10,
  },

  hint: {
    fontSize: 13,
    color: "#6B7280",
    lineHeight: 20,
  },

  daysContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 8,
  },

  dayButton: {
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    backgroundColor: "#E5E7EB",
  },

  selectedDay: {
    backgroundColor: "#2563EB",
  },

  dayText: {
    fontSize: 13,
    color: "#374151",
    fontWeight: "500",
  },

  selectedDayText: {
    color: "#FFFFFF",
  },

  switchRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },

  switchText: {
    flex: 1,
    marginRight: 12,
  },

  saveButton: {
    backgroundColor: "#2563EB",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 10,
  },

  saveButtonText: {
    color: "#FFFFFF",
    fontSize: 17,
    fontWeight: "bold",
  },
});

export default SettingsScreen;