"use client";

import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { CloudOff, CloudSun, Moon, RefreshCw, Sun } from "lucide-react";
import { useEffect, useState } from "react";
import DailyForecast from "./DailyForecast";
import FavoritesBar from "./FavoritesBar";
import HourlyForecast from "./HourlyForecast";
import PrecipitationChart from "./PrecipitationChart";
import SearchBar from "./SearchBar";
import Skeleton from "./Skeleton";
import StatsGrid from "./StatsGrid";
import WeatherCard from "./WeatherCard";
import WeatherEffects from "./WeatherEffects";
import { load, save } from "@/lib/storage";
import type { City, Scene, TempUnit } from "@/lib/types";
import { useForecast } from "@/lib/useForecast";
import { sceneFor, STRONG_WIND_KMH } from "@/lib/weatherCodes";

const DEFAULT_CITY: City = {
  id: "2643743",
  name: "London",
  latitude: 51.50853,
  longitude: -0.12574,
  country: "United Kingdom",
  countryCode: "GB",
  region: "England",
};

const SCENES: Scene[] = ["clear-day", "clear-night", "cloudy", "rain", "thunder", "snow", "fog"];

const isCity = (v: unknown): v is City => {
  const c = v as City | null;
  return (
    !!c &&
    typeof c.id === "string" &&
    typeof c.name === "string" &&
    Number.isFinite(c.latitude) &&
    Number.isFinite(c.longitude)
  );
};
const isCityList = (v: unknown): v is City[] => Array.isArray(v) && v.every(isCity);
const isUnit = (v: unknown): v is TempUnit => v === "C" || v === "F";
const isBoolean = (v: unknown): v is boolean => typeof v === "boolean";

/** A shared link carries the city in the query string. */
function cityFromUrl(params: URLSearchParams): City | null {
  const lat = params.get("lat");
  const lon = params.get("lon");
  const name = params.get("name");
  if (!lat || !lon || !name) return null;
  const latitude = Number(lat);
  const longitude = Number(lon);
  if (!(Math.abs(latitude) <= 90 && Math.abs(longitude) <= 180)) return null;
  return {
    id: params.get("id") ?? `geo:${latitude.toFixed(2)},${longitude.toFixed(2)}`,
    name: name.slice(0, 80),
    latitude,
    longitude,
    country: params.get("country")?.slice(0, 80) ?? undefined,
    countryCode: params.get("cc")?.slice(0, 2) ?? undefined,
  };
}

export default function WeatherApp() {
  const [city, setCity] = useState<City | null>(null);
  const [favorites, setFavorites] = useState<City[]>([]);
  const [unit, setUnit] = useState<TempUnit>("C");
  const [darkMode, setDarkMode] = useState(false);
  const [preview, setPreview] = useState<{ scene?: Scene; windy: boolean }>({ windy: false });
  const { forecast, error, loading, retry } = useForecast(city);

  // Restore saved state after mount (localStorage does not exist on the server).
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setCity(cityFromUrl(params) ?? load("city", isCity, DEFAULT_CITY));
    setFavorites(load("favorites", isCityList, []));
    setUnit(load("unit", isUnit, "C"));
    setDarkMode(load("dark", isBoolean, false));
    setPreview({
      scene: SCENES.find((s) => s === params.get("scene")),
      windy: params.has("wind"),
    });
  }, []);

  const selectCity = (next: City) => {
    setCity(next);
    save("city", next);
    // Drop share parameters so a reload shows the newly chosen city.
    if (window.location.search) window.history.replaceState(null, "", window.location.pathname);
  };

  const toggleFavorite = (target: City) => {
    const next = favorites.some((f) => f.id === target.id)
      ? favorites.filter((f) => f.id !== target.id)
      : [...favorites, target];
    setFavorites(next);
    save("favorites", next);
  };

  const toggleUnit = () => {
    const next = unit === "C" ? "F" : "C";
    setUnit(next);
    save("unit", next);
  };

  const toggleDark = () => {
    setDarkMode(!darkMode);
    save("dark", !darkMode);
  };

  // Keep the previous scene while the next city loads, so the background doesn't flash.
  const [lastSeen, setLastSeen] = useState(forecast?.current);
  if (forecast && forecast.current !== lastSeen) setLastSeen(forecast.current);
  const current = forecast?.current ?? lastSeen;
  const scene: Scene =
    preview.scene ?? (current ? sceneFor(current.weatherCode, current.isDay) : "clear-day");
  const isNight = preview.scene === "clear-night" || (current ? !current.isDay : false);
  const windy = preview.windy || (current?.windSpeed ?? 0) >= STRONG_WIND_KMH;
  const darkTone = darkMode || isNight || scene === "rain" || scene === "thunder";

  return (
    <MotionConfig reducedMotion="user">
      <div data-tone={darkTone ? "dark" : "light"} className="min-h-dvh text-ink">
        <WeatherEffects scene={scene} night={isNight} windy={windy} dimmed={darkMode} />

        <div className="relative mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:gap-5 sm:px-6 sm:py-8">
          <header className="relative z-30 flex flex-col gap-3 md:flex-row md:items-center">
            <div className="flex items-center justify-between md:contents">
              <h1 className="flex items-center gap-2 text-xl font-bold tracking-tight">
                <CloudSun className="size-7" aria-hidden /> Skycast
              </h1>
              <div className="flex gap-2 md:order-3">
                <button
                  type="button"
                  onClick={toggleUnit}
                  className="chip h-11 rounded-full px-4 text-sm font-semibold"
                  aria-label={`Switch to degrees ${unit === "C" ? "Fahrenheit" : "Celsius"}`}
                >
                  <span className={unit === "C" ? "" : "opacity-45"}>°C</span>
                  <span className="mx-1 opacity-45">/</span>
                  <span className={unit === "F" ? "" : "opacity-45"}>°F</span>
                </button>
                <button
                  type="button"
                  onClick={toggleDark}
                  className="chip grid size-11 place-items-center rounded-full"
                  aria-label="Dark mode"
                  aria-pressed={darkMode}
                >
                  {darkMode ? <Sun className="size-5" /> : <Moon className="size-5" />}
                </button>
              </div>
            </div>
            <div className="md:order-2 md:mx-auto md:w-full md:max-w-xl">
              <SearchBar onSelect={selectCity} />
            </div>
          </header>

          <FavoritesBar
            favorites={favorites}
            activeId={city?.id}
            onSelect={selectCity}
            onRemove={toggleFavorite}
          />

          <main aria-busy={loading}>
            <AnimatePresence mode="wait">
              <motion.div
                key={error && !forecast ? "error" : forecast && city ? city.id : "loading"}
                initial={{ opacity: 0, y: 18 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35 }}
                className="flex flex-col gap-4 sm:gap-5"
              >
                {error && !forecast ? (
                  <div role="alert" className="glass mx-auto mt-10 max-w-md p-8 text-center">
                    <CloudOff className="mx-auto size-10" aria-hidden />
                    <h2 className="mt-3 text-lg font-semibold">
                      Couldn&apos;t load the weather for {city?.name}
                    </h2>
                    <p className="mt-1 text-soft">{error}</p>
                    <button
                      type="button"
                      onClick={retry}
                      className="chip mt-5 inline-flex items-center gap-2 rounded-full px-5 py-2.5 font-semibold"
                    >
                      <RefreshCw className="size-4" /> Try again
                    </button>
                  </div>
                ) : forecast && city ? (
                  <>
                    {error && (
                      <p role="alert" className="glass px-5 py-3 text-sm">
                        Showing earlier data. The latest update failed: {error}
                      </p>
                    )}
                    <WeatherCard
                      city={city}
                      forecast={forecast}
                      unit={unit}
                      isFavorite={favorites.some((f) => f.id === city.id)}
                      onToggleFavorite={() => toggleFavorite(city)}
                    />
                    <StatsGrid forecast={forecast} />
                    <HourlyForecast hours={forecast.hourly} unit={unit} />
                    <div className="grid items-start gap-4 sm:gap-5 lg:grid-cols-5">
                      <div className="min-w-0 lg:col-span-3">
                        <PrecipitationChart hours={forecast.hourly} />
                      </div>
                      <div className="min-w-0 lg:col-span-2">
                        <DailyForecast days={forecast.daily} unit={unit} />
                      </div>
                    </div>
                  </>
                ) : (
                  <Skeleton />
                )}
              </motion.div>
            </AnimatePresence>
          </main>

          <footer className="pb-2 text-center text-xs text-soft">
            Weather data by{" "}
            <a className="underline" href="https://open-meteo.com/" target="_blank" rel="noreferrer">
              Open-Meteo.com
            </a>
            . Updates every 10 minutes.
          </footer>
        </div>
      </div>
    </MotionConfig>
  );
}
