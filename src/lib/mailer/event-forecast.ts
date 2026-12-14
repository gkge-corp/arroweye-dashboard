import "server-only";

const GEOCODE_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REQUEST_TIMEOUT_MS = 5_000;

export interface EventForecast {
  place: string;
  icon: string;
  high: number;
  low: number;
  rainChance: number;
  windKmh: number;
}

interface GeocodeResponse {
  results?: { name: string; latitude: number; longitude: number }[];
}

interface ForecastResponse {
  daily?: {
    weather_code: (number | null)[];
    temperature_2m_max: (number | null)[];
    temperature_2m_min: (number | null)[];
    precipitation_probability_max: (number | null)[];
    wind_speed_10m_max: (number | null)[];
  };
}

const getJson = async <T>(url: URL): Promise<T> => {
  const response = await fetch(url, {
    signal: AbortSignal.timeout(REQUEST_TIMEOUT_MS),
  });
  if (!response.ok) {
    throw new Error(`Forecast request failed with ${response.status}.`);
  }
  return response.json() as Promise<T>;
};

const findPlace = async (name: string) => {
  const url = new URL(GEOCODE_URL);
  url.searchParams.set("name", name);
  url.searchParams.set("count", "1");
  const { results } = await getJson<GeocodeResponse>(url);
  return results?.[0] ?? null;
};

/**
 * Place search only knows towns and cities, so "MUSON Centre · Marina Road, Lagos"
 * is tried from its last part ("Lagos") back to its first.
 */
const findEventPlace = async (location: string) => {
  const parts = location
    .split(/[,·]/)
    .map((part) => part.trim())
    .filter(Boolean)
    .reverse();

  for (const part of parts) {
    const place = await findPlace(part);
    if (place) return place;
  }
  return null;
};

// WMO weather codes, as Open-Meteo returns them.
const toWeatherIcon = (code: number) => {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code <= 48) return "🌫️";
  if (code <= 67 || (code >= 80 && code <= 82)) return "🌧️";
  if (code <= 77 || code === 85 || code === 86) return "🌨️";
  return "⛈️";
};

/** Null when the place can't be found or the date is outside the forecast window. */
export const getEventForecast = async (
  location: string,
  date: string,
): Promise<EventForecast | null> => {
  const place = await findEventPlace(location);
  if (!place) return null;

  const url = new URL(FORECAST_URL);
  url.searchParams.set("latitude", String(place.latitude));
  url.searchParams.set("longitude", String(place.longitude));
  url.searchParams.set(
    "daily",
    "weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,wind_speed_10m_max",
  );
  url.searchParams.set("timezone", "auto");
  url.searchParams.set("start_date", date);
  url.searchParams.set("end_date", date);

  let daily: ForecastResponse["daily"];
  try {
    ({ daily } = await getJson<ForecastResponse>(url));
  } catch (error) {
    // Dates past the forecast window come back as 400s; that's "no forecast yet".
    console.warn(`No forecast for ${date} at ${place.name}:`, error);
    return null;
  }

  const code = daily?.weather_code[0];
  const high = daily?.temperature_2m_max[0];
  const low = daily?.temperature_2m_min[0];
  if (code == null || high == null || low == null) return null;

  return {
    place: place.name,
    icon: toWeatherIcon(code),
    high: Math.round(high),
    low: Math.round(low),
    rainChance: daily?.precipitation_probability_max[0] ?? 0,
    windKmh: Math.round(daily?.wind_speed_10m_max[0] ?? 0),
  };
};

/** For emails: a failed lookup is logged and the email goes out without a forecast. */
export const loadEventForecast = async (location?: string, date?: string) => {
  if (!location || !date) return null;
  try {
    return await getEventForecast(location, date);
  } catch (error) {
    console.error(`Forecast for ${location} on ${date} failed:`, error);
    return null;
  }
};
