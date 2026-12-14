const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";

export interface WeatherData {
  currentTemperature: number;
  forecastTemperature: number;
  forecastTime: string;
}

interface Place {
  latitude: number;
  longitude: number;
  timezone: string;
}

// Look up coordinates and time zone for a city name
const findPlace = async (city: string): Promise<Place> => {
  const name = city.trim();

  if (!name) {
    throw new Error("No location set");
  }

  try {
    const response = await fetch(
    `${GEOCODING_URL}?name=${encodeURIComponent(name)}&count=1&format=json`
  );

    if (!response.ok) {
    throw new Error("Failed to look up location");
  }

    const data = await response.json();
    const place = data.results?.[0];

    if (!place) {
    throw new Error(`Location "${name}" not found`);
  }

    return {
    latitude: place.latitude,
    longitude: place.longitude,
    timezone: place.timezone ?? "auto",
    };
  }catch (error) {
    console.error("Geocoding error:", error);
    throw error;
  }
};

export const getWeather = async (
  location: string,
  departureTime: string = "07:00"
): Promise<WeatherData> => {
  const place = await findPlace(location);

  const response = await fetch(
    `${FORECAST_URL}?latitude=${place.latitude}` +
      `&longitude=${place.longitude}` +
      "&hourly=temperature_2m" +
      "&current=temperature_2m" +
      `&timezone=${encodeURIComponent(place.timezone)}` +
      "&forecast_days=3"
  );

  if (!response.ok) {
    throw new Error("Failed to fetch weather data");
  }

  const data = await response.json();

  const times: string[] = data.hourly.time;
  const temperatures: number[] = data.hourly.temperature_2m;

  // Find the next occurrence of departure time in the location's local time.
  const formatter = new Intl.DateTimeFormat("en-CA", {
    timeZone: data.timezone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });

  const parts = formatter.formatToParts(new Date());
  const getPart = (type: string) =>
    parts.find((part) => part.type === type)?.value ?? "";

  const today = `${getPart("year")}-${getPart("month")}-${getPart("day")}`;
  const currentHour = Number(getPart("hour"));
  const currentMinute = Number(getPart("minute"));

  const [departureHour, departureMinute] = departureTime
    .split(":")
    .map(Number);

  const isTomorrow =
    currentHour * 60 + currentMinute >=
    departureHour * 60 + departureMinute;

  const targetDate = new Date(`${today}T12:00:00Z`);
  if (isTomorrow) {
    targetDate.setUTCDate(targetDate.getUTCDate() + 1);
  }

  const targetDay = targetDate.toISOString().slice(0, 10);
  const targetHour = `${String(departureHour).padStart(2, "0")}:00`;
  const targetTime = `${targetDay}T${targetHour}`;

  const index = times.indexOf(targetTime);

  if (index === -1 || !Number.isFinite(temperatures[index])) {
    throw new Error("Forecast for departure time is unavailable");
  }

  return {
    currentTemperature: data.current.temperature_2m,
    forecastTemperature: temperatures[index],
    forecastTime: targetTime,
  };
};