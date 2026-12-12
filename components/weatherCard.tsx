
import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from "react-native";

interface WeatherCardProps {
  location?: string;
  currentTemperature: number | null;
  forecastTemperature: number | null;
  departureTime: string;
  loading: boolean;
  error: string | null;
  onRefresh: () => void;
}

const WeatherCard: React.FC<WeatherCardProps> = ({
  location = "Oulu",
  currentTemperature,
  forecastTemperature,
  departureTime,
  loading,
  error,
  onRefresh,
}) => {
  const formatTemperature = (temperature: number | null) => {
    if (temperature === null) {
      return "--";
    }

    return `${temperature.toFixed(1)}°C`;
  };

  return (
    <View style={styles.card}>
      {/* Header */}
      <View style={styles.header}>
        <Text style={styles.title}>Weather Forecast</Text>

        <TouchableOpacity
          style={styles.refreshButton}
          onPress={onRefresh}
          disabled={loading}
        >
          <Text style={styles.refreshText}>Refresh</Text>
        </TouchableOpacity>
      </View>

      {/* Location */}
      <Text style={styles.location}>📍 {location}</Text>

      {/* Loading */}
      {loading ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color="#2563EB" />
          <Text style={styles.infoText}>Loading weather...</Text>
        </View>
      ) : error ? (
        <View style={styles.center}>
          <Text style={styles.errorText}>{error}</Text>
          <Text style={styles.infoText}>
            Please check your internet connection.
          </Text>
        </View>
      ) : (
        <>
          {/* Current Temperature */}
          <View style={styles.temperatureSection}>
            <Text style={styles.label}>Current Temperature</Text>

            <Text style={styles.currentTemperature}>
              {formatTemperature(currentTemperature)}
            </Text>
          </View>

          {/* Forecast Temperature */}
          <View style={styles.forecastSection}>
            <Text style={styles.label}>
              Forecast at {departureTime}
            </Text>

            <Text style={styles.forecastTemperature}>
              {formatTemperature(forecastTemperature)}
            </Text>
          </View>
        </>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 16,
    marginBottom: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOpacity: 0.08,
    shadowRadius: 6,
    shadowOffset: {
      width: 0,
      height: 2,
    },
  },

  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },

  title: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#1F2937",
  },

  refreshButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
    backgroundColor: "#EFF6FF",
    borderRadius: 8,
  },

  refreshText: {
    color: "#2563EB",
    fontWeight: "600",
  },

  location: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 20,
  },

  temperatureSection: {
    marginBottom: 18,
  },

  label: {
    fontSize: 14,
    color: "#6B7280",
    marginBottom: 6,
  },

  currentTemperature: {
    fontSize: 36,
    fontWeight: "bold",
    color: "#1F2937",
  },

  forecastSection: {
    backgroundColor: "#EFF6FF",
    padding: 15,
    borderRadius: 12,
  },

  forecastTemperature: {
    fontSize: 32,
    fontWeight: "bold",
    color: "#2563EB",
  },

  center: {
    alignItems: "center",
    paddingVertical: 20,
  },

  infoText: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 10,
    textAlign: "center",
  },

  errorText: {
    fontSize: 14,
    color: "#DC2626",
    textAlign: "center",
  },
});

export default WeatherCard;