import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Alert,
  ScrollView,
} from "react-native";
import {getWeather} from "../services/api";
import WeatherCard from "../components/weatherCard";
import { loadSettings } from "../services/storageService";


const HomeScreen = () => {
  // Temporary data
const [departureTime, setDepartureTime] = useState("07:00");
const [location, setLocation] = useState("Oulu");

const [temperature, setTemperature] = useState<number | null>(null);
const [currentTemperature, setCurrentTemperature] =
  useState<number | null>(null);
const [weatherLoading, setWeatherLoading] = useState(true);
const [weatherError, setWeatherError] = useState<string | null>(null);

const heatingDuration =
  temperature === null
    ? 0
    : temperature <= -15
      ? 60
      : temperature <= -10
        ? 45
        : temperature <= -5
          ? 30
          : temperature <= 0
            ? 15
            : 0;

  const [remainingSeconds, setRemainingSeconds] = useState(0);
  const [isRunning, setIsRunning] = useState(false);
  const [endTimestamp, setEndTimestamp] = useState<number | null>(null);

  const refreshSettings = async () => {
  try {
    const settings = await loadSettings();

    setDepartureTime(settings.departureTime);
    setLocation(settings.location);
  } catch (error) {
    console.error("Failed to load settings:", error);
  }
};
  useEffect(() => {
  refreshSettings();
  }, []);


  // Calculate recommended start time
  const calculateStartTime = () => {
    const [hours, minutes] = departureTime.split(":").map(Number);

    const totalMinutes = hours * 60 + minutes - heatingDuration;
    const normalized = ((totalMinutes % 1440) + 1440) % 1440;

    const startHour = Math.floor(normalized / 60);
    const startMinute = normalized % 60;

    return `${String(startHour).padStart(2, "0")}:${String(
      startMinute
    ).padStart(2, "0")}`;
  };

  // Incremented per request so only the latest one updates state
  const requestIdRef = useRef(0);

  const loadWeather = useCallback(async (isActive: () => boolean = () => true) => {
    const requestId = ++requestIdRef.current;
    const isLatest = () => isActive() && requestId === requestIdRef.current;

    try {
      setWeatherLoading(true);
      setWeatherError(null);

      const weather = await getWeather(location, departureTime);

      if (!isLatest()) return;
      setTemperature(weather.forecastTemperature);
      setCurrentTemperature(weather.currentTemperature);
    } catch (error) {
      if (!isLatest()) return;
      setWeatherError(
        error instanceof Error ? error.message : "Failed to load weather"
      );
    } finally {
      if (isLatest()) setWeatherLoading(false);
    }
  }, [location, departureTime]);

  // Fetch weather on mount and whenever location or departure time changes
  useEffect(() => {
    let cancelled = false;

    loadWeather(() => !cancelled);

    // Ignore any pending result if the screen unmounts or the inputs change
    return () => {
      cancelled = true;
    };
  }, [loadWeather]);

  // Countdown based on actual time
  useEffect(() => {
    if (!isRunning || endTimestamp === null) return;

    const updateCountdown = () => {
      const seconds = Math.max(
        0,
        Math.ceil((endTimestamp - Date.now()) / 1000)
      );

      setRemainingSeconds(seconds);

      if (seconds === 0) {
        setIsRunning(false);
        setEndTimestamp(null);

        Alert.alert(
          "Heating Complete",
          "Please turn off your car heater!",
          [{ text: "OK" }]
        );
      }
    };

    updateCountdown();

    const interval = setInterval(updateCountdown, 1000);

    return () => clearInterval(interval);
  }, [isRunning, endTimestamp]);

  const startHeating = () => {
    const durationSeconds = heatingDuration * 60;

    setRemainingSeconds(durationSeconds);
    setEndTimestamp(Date.now() + durationSeconds * 1000);
    setIsRunning(true);
  };

  const cancelHeating = () => {
    setIsRunning(false);
    setEndTimestamp(null);
    setRemainingSeconds(0);
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;

    return `${String(minutes).padStart(2, "0")}:${String(secs).padStart(
      2,
      "0"
    )}`;
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
    >
      <Text style={styles.title}>Car Heating Reminder</Text>

      {/* Weather */}
      <WeatherCard
        location={location}
        currentTemperature={currentTemperature}
        forecastTemperature={temperature}
        departureTime={departureTime}
        loading={weatherLoading}
        error={weatherError}
        onRefresh={() => loadWeather()}
      />

      {/* Schedule */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Heating Schedule</Text>

        <Text>Departure Time: {departureTime}</Text>
        <Text>Recommended Duration: {heatingDuration} min</Text>
        <Text>Suggested Start: {calculateStartTime()}</Text>
      </View>

      {/* Timer */}
      <View style={styles.card}>
        <Text style={styles.cardTitle}>Heating Timer</Text>

        <Text style={styles.timer}>
          {formatTime(remainingSeconds)}
        </Text>

        {!isRunning ? (
          <TouchableOpacity
            style={styles.startButton}
            onPress={startHeating}
          >
            <Text style={styles.buttonText}>Start Heating</Text>
          </TouchableOpacity>
        ) : (
          <TouchableOpacity
            style={styles.cancelButton}
            onPress={cancelHeating}
          >
            <Text style={styles.buttonText}>Cancel</Text>
          </TouchableOpacity>
        )}
      </View>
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
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    marginTop: 30,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    elevation: 3,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 12,
  },
  timer: {
    fontSize: 48,
    fontWeight: "bold",
    textAlign: "center",
    marginVertical: 20,
  },
  startButton: {
    backgroundColor: "#16A34A",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  cancelButton: {
    backgroundColor: "#DC2626",
    padding: 15,
    borderRadius: 10,
    alignItems: "center",
  },
  buttonText: {
    color: "#FFFFFF",
    fontSize: 18,
    fontWeight: "bold",
  },
});

export default HomeScreen;