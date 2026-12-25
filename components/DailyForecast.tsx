"use client";

import { motion } from "framer-motion";
import { Droplet } from "lucide-react";
import Card from "./Card";
import WeatherIcon from "./WeatherIcon";
import { percent, temp, weekday } from "@/lib/format";
import type { DayPoint, TempUnit } from "@/lib/types";

export default function DailyForecast({ days, unit }: { days: DayPoint[]; unit: TempUnit }) {
  const weekMin = Math.min(...days.map((d) => d.min));
  const weekMax = Math.max(...days.map((d) => d.max));
  const span = weekMax - weekMin || 1;

  return (
    <Card label="7-day forecast" delay={0.25}>
      <h3 className="mb-2 font-semibold">7-day forecast</h3>
      <ul className="divide-y divide-track">
        {days.map((day, i) => (
          <motion.li
            key={day.date}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.25 + i * 0.06 }}
            className="flex items-center gap-2 py-2.5"
          >
            <span className="w-12 shrink-0 text-sm font-semibold">
              {i === 0 ? "Today" : weekday(day.date)}
            </span>
            <WeatherIcon code={day.weatherCode} className="size-9 shrink-0" />
            <span className="flex w-12 shrink-0 items-center gap-0.5 text-xs font-medium text-accent">
              <Droplet className="size-3" aria-label="Rain probability" />
              {percent(day.precipProbability)}
            </span>
            <span className="w-9 text-right text-sm text-soft tabular-nums">
              <span className="sr-only">Low </span>
              {temp(day.min, unit)}
            </span>
            <span className="relative h-1.5 flex-1 rounded-full bg-track" aria-hidden>
              <motion.span
                className="absolute inset-y-0 rounded-full bg-linear-to-r from-sky-400 to-amber-400"
                initial={{ width: 0 }}
                animate={{ width: `${((day.max - day.min) / span) * 100}%` }}
                style={{ left: `${((day.min - weekMin) / span) * 100}%` }}
                transition={{ delay: 0.4 + i * 0.06, duration: 0.6 }}
              />
            </span>
            <span className="w-9 text-right text-sm font-semibold tabular-nums">
              <span className="sr-only">High </span>
              {temp(day.max, unit)}
            </span>
          </motion.li>
        ))}
      </ul>
    </Card>
  );
}
