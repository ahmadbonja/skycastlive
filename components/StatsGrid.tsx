"use client";

import { motion } from "framer-motion";
import { CloudRain, Droplets, Gauge, Sun, Sunrise, Sunset, Umbrella, Wind } from "lucide-react";
import Card from "./Card";
import { clockLabel, hourLabel, minutesOfDay, percent } from "@/lib/format";
import type { Forecast } from "@/lib/types";

export default function StatsGrid({ forecast }: { forecast: Forecast }) {
  const { current, daily } = forecast;
  const today = daily[0];
  const uv = current.uvIndex;

  return (
    <div className="grid gap-4 sm:grid-cols-2 sm:gap-5 lg:grid-cols-4">
      <RainCard forecast={forecast} />

      <Stat icon={<Droplets />} title="Humidity" delay={0.1} value={`${current.humidity}%`}>
        <Meter fraction={current.humidity / 100} />
        <p>
          {current.humidity < 30 ? "Dry air" : current.humidity <= 60 ? "Comfortable" : "Humid"}
        </p>
      </Stat>

      <Stat
        icon={<Wind />}
        title="Wind speed"
        delay={0.15}
        value={String(Math.round(current.windSpeed))}
        suffix="km/h"
      >
        <Meter fraction={current.windSpeed / 80} />
        <p>{windLabel(current.windSpeed)}</p>
      </Stat>

      <Stat
        icon={<Gauge />}
        title="Pressure"
        delay={0.2}
        value={String(Math.round(current.pressure))}
        suffix="hPa"
      >
        <Meter fraction={(current.pressure - 960) / 80} />
        <p>{current.pressure < 1005 ? "Low" : current.pressure <= 1022 ? "Normal" : "High"}</p>
      </Stat>

      <Stat
        icon={<Sun />}
        title="UV index"
        delay={0.25}
        value={uv === null ? "—" : uv.toFixed(1)}
      >
        <div
          className="relative h-2 rounded-full"
          style={{ background: "linear-gradient(90deg,#3ecf6b,#facc15,#fb923c,#ef4444,#a855f7)" }}
        >
          {uv !== null && (
            <motion.span
              className="absolute -top-1 size-4 -translate-x-1/2 rounded-full border-2 border-slate-700 bg-white"
              initial={{ left: "0%" }}
              animate={{ left: `${Math.min(uv / 11, 1) * 100}%` }}
              transition={{ duration: 1, delay: 0.3 }}
            />
          )}
        </div>
        <p>{uvLabel(uv)}</p>
      </Stat>

      <SunCard
        sunrise={today.sunrise}
        sunset={today.sunset}
        now={current.time}
      />
    </div>
  );
}

function RainCard({ forecast }: { forecast: Forecast }) {
  const { current, daily, hourly } = forecast;
  const chance = hourly[0]?.precipProbability ?? null;
  const next12 = hourly.slice(0, 12).filter((h) => h.precipProbability !== null);
  const peak = next12.length
    ? next12.reduce((a, b) => (b.precipProbability! > a.precipProbability! ? b : a))
    : null;

  let advice = "Rain data is not available for this location.";
  if (peak) {
    const p = peak.precipProbability!;
    if (p >= 60) advice = `Take an umbrella: ${p}% chance around ${hourLabel(peak.time)}.`;
    else if (p >= 30) advice = `Showers are possible, up to ${p}% around ${hourLabel(peak.time)}.`;
    else advice = "Rain is unlikely in the next 12 hours.";
  }

  return (
    <Card
      label="Rain probability"
      delay={0.05}
      className="relative overflow-hidden ring-2 ring-sky-500/60 sm:col-span-2 lg:row-span-2"
    >
      <h3 className="flex items-center gap-2 font-semibold">
        <CloudRain className="size-5" aria-hidden /> Rain probability
      </h3>
      <div className="mt-4 flex items-center justify-between gap-4">
        <div>
          <p className="text-7xl font-bold tracking-tighter tabular-nums sm:text-8xl">
            {percent(chance)}
          </p>
          <p className="text-soft">chance this hour</p>
        </div>
        {/* A drop that fills up to the current probability */}
        <svg viewBox="0 0 100 130" className="w-24 shrink-0 sm:w-32" aria-hidden>
          <defs>
            <clipPath id="drop-clip">
              <path d="M50 4C50 4 8 58 8 84a42 42 0 0 0 84 0C92 58 50 4 50 4Z" />
            </clipPath>
          </defs>
          <g clipPath="url(#drop-clip)">
            <rect width="100" height="130" fill="var(--track)" />
            <motion.g
              initial={{ y: 130 }}
              animate={{ y: 128 - ((chance ?? 0) / 100) * 124 }}
              transition={{ duration: 1.4, ease: "easeOut" }}
            >
              <motion.path
                d="M-100 6q25-10 50 0t50 0t50 0t50 0V140H-100Z"
                fill="#2f9bf0"
                animate={{ x: [0, 100] }}
                transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
              />
            </motion.g>
          </g>
          <path
            d="M50 4C50 4 8 58 8 84a42 42 0 0 0 84 0C92 58 50 4 50 4Z"
            fill="none"
            stroke="currentColor"
            strokeOpacity=".35"
            strokeWidth="3"
          />
        </svg>
      </div>
      <p className="mt-4 flex items-start gap-2 font-medium">
        <Umbrella className="mt-0.5 size-5 shrink-0" aria-hidden /> {advice}
      </p>
      <p className="mt-2 text-sm text-soft">
        Today&apos;s maximum {percent(daily[0].precipProbability)} · Precipitation now{" "}
        {current.precipitation} mm
      </p>
    </Card>
  );
}

function Stat(props: {
  icon: React.ReactNode;
  title: string;
  value: string;
  suffix?: string;
  delay: number;
  children: React.ReactNode;
}) {
  return (
    <Card label={props.title} delay={props.delay}>
      <h3 className="flex items-center gap-2 text-sm font-semibold text-soft [&>svg]:size-5">
        {props.icon} {props.title}
      </h3>
      <p className="my-3 text-4xl font-semibold tracking-tight tabular-nums">
        {props.value}
        {props.suffix && <span className="ml-1 text-lg font-medium">{props.suffix}</span>}
      </p>
      <div className="space-y-2 text-sm text-soft">{props.children}</div>
    </Card>
  );
}

function Meter({ fraction }: { fraction: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-track">
      <motion.div
        className="h-full rounded-full bg-accent"
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(fraction, 1)) * 100}%` }}
        transition={{ duration: 1, delay: 0.3, ease: "easeOut" }}
      />
    </div>
  );
}

/** Sunrise and sunset with the sun's position along an arc. */
function SunCard({
  sunrise,
  sunset,
  now,
}: {
  sunrise: string;
  sunset: string;
  now: string;
}) {
  const span = minutesOfDay(sunset) - minutesOfDay(sunrise);
  const progress = span > 0 ? (minutesOfDay(now) - minutesOfDay(sunrise)) / span : 0;
  const t = Math.max(0, Math.min(progress, 1));
  const isUp = progress > 0 && progress < 1;
  const point = (p: number) => ({
    x: 100 - 85 * Math.cos(Math.PI * p),
    y: 62 - 52 * Math.sin(Math.PI * p),
  });
  const path = Array.from({ length: 41 }, (_, i) => point(i / 40))
    .map(({ x, y }, i) => `${i ? "L" : "M"}${x.toFixed(1)} ${y.toFixed(1)}`)
    .join("");
  const sun = point(t);

  return (
    <Card label="Sunrise and sunset" delay={0.3} className="sm:col-span-2 lg:col-span-4">
      <div className="flex items-end justify-between gap-3">
        <SunTime icon={<Sunrise />} title="Sunrise" value={clockLabel(sunrise)} />
        <svg viewBox="0 0 200 70" className="hidden h-24 flex-1 min-[420px]:block" aria-hidden>
          <path d={path} fill="none" stroke="currentColor" strokeOpacity=".3" strokeDasharray="4 4" />
          <motion.path
            d={path}
            fill="none"
            stroke="#f59e0b"
            strokeWidth="2.5"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: t }}
            transition={{ duration: 1.4, delay: 0.3 }}
          />
          <line x1="0" y1="62" x2="200" y2="62" stroke="currentColor" strokeOpacity=".25" />
          {isUp && (
            <motion.circle
              r="7"
              fill="#fbbf24"
              style={{ filter: "drop-shadow(0 0 6px #fbbf24)" }}
              initial={{ cx: point(0).x, cy: point(0).y, opacity: 0 }}
              animate={{ cx: sun.x, cy: sun.y, opacity: 1 }}
              transition={{ duration: 1, delay: 0.9 }}
            />
          )}
        </svg>
        <SunTime icon={<Sunset />} title="Sunset" value={clockLabel(sunset)} />
      </div>
    </Card>
  );
}

function SunTime({ icon, title, value }: { icon: React.ReactNode; title: string; value: string }) {
  return (
    <div className="text-center [&>svg]:mx-auto [&>svg]:size-7">
      {icon}
      <p className="text-sm text-soft">{title}</p>
      <p className="text-xl font-semibold whitespace-nowrap tabular-nums">{value}</p>
    </div>
  );
}

const windLabel = (kmh: number) =>
  kmh < 12 ? "Calm to light" : kmh < 30 ? "Breezy" : kmh < 60 ? "Strong wind" : "Very strong wind";

function uvLabel(uv: number | null) {
  if (uv === null) return "Not available";
  if (uv < 3) return "Low";
  if (uv < 6) return "Moderate: wear sunscreen";
  if (uv < 8) return "High: seek shade at midday";
  return uv < 11 ? "Very high: limit sun exposure" : "Extreme: avoid the sun";
}
