export interface City {
  id: string;
  name: string;
  latitude: number;
  longitude: number;
  country?: string;
  countryCode?: string;
  region?: string;
}

export type TempUnit = "C" | "F";

export type Scene =
  | "clear-day"
  | "clear-night"
  | "cloudy"
  | "rain"
  | "thunder"
  | "snow"
  | "fog";

export interface CurrentWeather {
  /** Local time of the city, "YYYY-MM-DDTHH:mm" */
  time: string;
  temperature: number;
  apparentTemperature: number;
  humidity: number;
  isDay: boolean;
  precipitation: number;
  weatherCode: number;
  windSpeed: number;
  pressure: number;
  uvIndex: number | null;
}

export interface HourPoint {
  time: string;
  temperature: number;
  precipProbability: number | null;
  weatherCode: number;
  isDay: boolean;
}

export interface DayPoint {
  date: string;
  weatherCode: number;
  max: number;
  min: number;
  precipProbability: number | null;
  sunrise: string;
  sunset: string;
}

export interface Forecast {
  timezone: string;
  current: CurrentWeather;
  /** The next 24 hours, starting with the current hour */
  hourly: HourPoint[];
  daily: DayPoint[];
}

/* Raw API shapes */

export interface GeocodingResponse {
  results?: Array<{
    id: number;
    name: string;
    latitude: number;
    longitude: number;
    country?: string;
    country_code?: string;
    admin1?: string;
  }>;
}

export interface ForecastResponse {
  timezone: string;
  current: {
    time: string;
    temperature_2m: number;
    relative_humidity_2m: number;
    apparent_temperature: number;
    is_day: number;
    precipitation: number;
    weather_code: number;
    wind_speed_10m: number;
    pressure_msl: number;
    uv_index: number | null;
  };
  hourly: {
    time: string[];
    temperature_2m: number[];
    precipitation_probability: Array<number | null>;
    weather_code: number[];
  };
  daily: {
    time: string[];
    weather_code: number[];
    temperature_2m_max: number[];
    temperature_2m_min: number[];
    precipitation_probability_max: Array<number | null>;
    sunrise: string[];
    sunset: string[];
  };
}
