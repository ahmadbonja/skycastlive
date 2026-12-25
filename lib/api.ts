import type { City, Forecast, ForecastResponse, GeocodingResponse } from "./types";

const GEOCODING_URL = "https://geocoding-api.open-meteo.com/v1/search";
const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const REVERSE_URL = "https://api.bigdatacloud.net/data/reverse-geocode-client";

async function getJson<T>(url: string, signal?: AbortSignal): Promise<T> {
  let res: Response;
  try {
    res = await fetch(url, { cache: "no-store", signal });
  } catch (err) {
    if (err instanceof DOMException && err.name === "AbortError") throw err;
    throw new Error("Network error. Check your internet connection and try again.");
  }
  if (!res.ok) {
    throw new Error(
      res.status === 429
        ? "The weather service is busy. Please wait a moment and try again."
        : `The weather service returned an error (${res.status}).`,
    );
  }
  return (await res.json()) as T;
}

export async function searchCities(query: string, signal?: AbortSignal): Promise<City[]> {
  const url = `${GEOCODING_URL}?name=${encodeURIComponent(query)}&count=5&language=en`;
  const data = await getJson<GeocodingResponse>(url, signal);
  return (data.results ?? []).map((r) => ({
    id: String(r.id),
    name: r.name,
    latitude: r.latitude,
    longitude: r.longitude,
    country: r.country,
    countryCode: r.country_code,
    region: r.admin1,
  }));
}

/** Turns coordinates into a place name. Falls back to "My location" if the lookup fails. */
export async function reverseGeocode(latitude: number, longitude: number): Promise<City> {
  const fallback: City = {
    id: `geo:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
    name: "My location",
    latitude,
    longitude,
  };
  try {
    const data = await getJson<{
      city?: string;
      locality?: string;
      principalSubdivision?: string;
      countryName?: string;
      countryCode?: string;
    }>(
      `${REVERSE_URL}?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`,
      AbortSignal.timeout(6000),
    );
    return {
      ...fallback,
      name: data.city || data.locality || fallback.name,
      region: data.principalSubdivision,
      country: data.countryName,
      countryCode: data.countryCode,
    };
  } catch {
    return fallback;
  }
}

export async function fetchForecast(city: City, signal?: AbortSignal): Promise<Forecast> {
  const url =
    `${FORECAST_URL}?latitude=${city.latitude}&longitude=${city.longitude}` +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,precipitation,weather_code,wind_speed_10m,pressure_msl,uv_index" +
    "&hourly=temperature_2m,precipitation_probability,weather_code" +
    "&daily=weather_code,temperature_2m_max,temperature_2m_min,precipitation_probability_max,sunrise,sunset" +
    "&timezone=auto&forecast_days=7";
  return normalize(await getJson<ForecastResponse>(url, signal));
}

function normalize({ timezone, current, hourly, daily }: ForecastResponse): Forecast {
  const days = daily.time.map((date, i) => ({
    date,
    weatherCode: daily.weather_code[i],
    max: daily.temperature_2m_max[i],
    min: daily.temperature_2m_min[i],
    precipProbability: daily.precipitation_probability_max[i],
    sunrise: daily.sunrise[i],
    sunset: daily.sunset[i],
  }));

  // All API times are local to the city, so compare them as strings.
  const currentHour = current.time.slice(0, 13);
  const start = Math.max(0, hourly.time.findIndex((t) => t.slice(0, 13) >= currentHour));

  const hours = hourly.time.slice(start, start + 24).map((time, offset) => {
    const i = start + offset;
    const day = days.find((d) => time.startsWith(d.date));
    return {
      time,
      temperature: hourly.temperature_2m[i],
      precipProbability: hourly.precipitation_probability[i],
      weatherCode: hourly.weather_code[i],
      isDay: day ? time >= day.sunrise && time < day.sunset : true,
    };
  });

  return {
    timezone,
    current: {
      time: current.time,
      temperature: current.temperature_2m,
      apparentTemperature: current.apparent_temperature,
      humidity: current.relative_humidity_2m,
      isDay: current.is_day === 1,
      precipitation: current.precipitation,
      weatherCode: current.weather_code,
      windSpeed: current.wind_speed_10m,
      pressure: current.pressure_msl,
      uvIndex: current.uv_index,
    },
    hourly: hours,
    daily: days,
  };
}
