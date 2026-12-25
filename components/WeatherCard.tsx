"use client";

import { Check, Share2, Star } from "lucide-react";
import { useState } from "react";
import AnimatedNumber from "./AnimatedNumber";
import Card from "./Card";
import Flag from "./Flag";
import WeatherIcon from "./WeatherIcon";
import { clockLabel, longDate, temp, toUnit } from "@/lib/format";
import type { City, Forecast, TempUnit } from "@/lib/types";
import { describeWeather } from "@/lib/weatherCodes";

interface Props {
  city: City;
  forecast: Forecast;
  unit: TempUnit;
  isFavorite: boolean;
  onToggleFavorite: () => void;
}

export default function WeatherCard({
  city,
  forecast,
  unit,
  isFavorite,
  onToggleFavorite,
}: Props) {
  const [notice, setNotice] = useState<string | null>(null);
  const { current, daily } = forecast;
  const today = daily[0];
  const condition = describeWeather(current.weatherCode).label;

  const share = async () => {
    const params = new URLSearchParams({
      lat: String(city.latitude),
      lon: String(city.longitude),
      name: city.name,
      id: city.id,
    });
    if (city.country) params.set("country", city.country);
    if (city.countryCode) params.set("cc", city.countryCode);
    const url = `${window.location.origin}${window.location.pathname}?${params}`;
    const text = `${city.name}: ${temp(current.temperature, unit)}${unit}, ${condition.toLowerCase()}.`;

    try {
      if (navigator.share) {
        await navigator.share({ title: `Weather in ${city.name}`, text, url });
        return;
      }
      await navigator.clipboard.writeText(`${text} ${url}`);
      setNotice("Copied to clipboard");
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setNotice("Couldn't share from this browser");
    }
    window.setTimeout(() => setNotice(null), 2500);
  };

  return (
    <Card label="Current weather" className="sm:p-8">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="flex items-center gap-2.5 text-2xl font-bold tracking-tight sm:text-3xl">
            <Flag code={city.countryCode} />
            <span className="truncate">{city.name}</span>
          </h2>
          <p className="mt-1 text-sm text-soft">
            {[city.region, city.country].filter(Boolean).join(", ")}
          </p>
          <p className="text-sm text-soft">
            {longDate(current.time)} · {clockLabel(current.time)} local time
          </p>
        </div>
        <div className="flex shrink-0 gap-2">
          <button
            type="button"
            onClick={onToggleFavorite}
            aria-pressed={isFavorite}
            aria-label="Save as favorite"
            className="chip grid size-10 place-items-center rounded-full"
          >
            <Star className={`size-5 ${isFavorite ? "fill-amber-400 text-amber-500" : ""}`} />
          </button>
          <button
            type="button"
            onClick={share}
            aria-label="Share weather"
            className="chip grid size-10 place-items-center rounded-full"
          >
            {notice === "Copied to clipboard" ? (
              <Check className="size-5" />
            ) : (
              <Share2 className="size-5" />
            )}
          </button>
        </div>
      </div>

      <p role="status" className="min-h-5 text-right text-sm font-medium">
        {notice}
      </p>

      <div className="flex flex-col-reverse items-center gap-2 sm:flex-row sm:justify-between">
        <div className="text-center sm:text-left">
          <p className="text-[6.5rem] leading-none font-extralight tracking-tighter tabular-nums sm:text-[10rem]">
            <AnimatedNumber key={unit} value={toUnit(current.temperature, unit)} />
            <span className="align-top text-4xl font-light sm:text-6xl">°{unit}</span>
          </p>
          <p className="mt-2 text-2xl font-semibold">{condition}</p>
          <p className="mt-1 text-soft">
            Feels like {temp(current.apparentTemperature, unit)} · High {temp(today.max, unit)} ·
            Low {temp(today.min, unit)}
          </p>
        </div>
        <WeatherIcon
          code={current.weatherCode}
          isDay={current.isDay}
          labelled={false}
          className="size-44 shrink-0 drop-shadow-xl sm:mr-6 sm:size-64"
        />
      </div>
    </Card>
  );
}
