"use client";

import { motion } from "framer-motion";
import { ChevronLeft, ChevronRight, Droplet } from "lucide-react";
import { useRef } from "react";
import Card from "./Card";
import WeatherIcon from "./WeatherIcon";
import { hourLabel, percent, temp } from "@/lib/format";
import type { HourPoint, TempUnit } from "@/lib/types";

export default function HourlyForecast({ hours, unit }: { hours: HourPoint[]; unit: TempUnit }) {
  const scroller = useRef<HTMLUListElement>(null);
  const scroll = (direction: 1 | -1) => {
    const el = scroller.current;
    el?.scrollBy({ left: direction * el.clientWidth * 0.8, behavior: "smooth" });
  };

  return (
    <Card label="Hourly forecast" delay={0.15}>
      <div className="mb-3 flex items-center justify-between">
        <h3 className="font-semibold">Next 24 hours</h3>
        <div className="hidden gap-2 sm:flex">
          <button
            type="button"
            onClick={() => scroll(-1)}
            aria-label="Earlier hours"
            className="chip grid size-8 place-items-center rounded-full"
          >
            <ChevronLeft className="size-4" />
          </button>
          <button
            type="button"
            onClick={() => scroll(1)}
            aria-label="Later hours"
            className="chip grid size-8 place-items-center rounded-full"
          >
            <ChevronRight className="size-4" />
          </button>
        </div>
      </div>

      <ul ref={scroller} tabIndex={0} className="scroll-thin flex snap-x gap-2 overflow-x-auto pb-2">
        {hours.map((hour, i) => (
          <motion.li
            key={hour.time}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: Math.min(i, 12) * 0.04 }}
            className={`flex w-18 shrink-0 snap-start flex-col items-center gap-2 rounded-2xl py-3 ${
              i === 0 ? "bg-track" : ""
            }`}
          >
            <span className="text-sm font-medium text-soft">
              {i === 0 ? "Now" : hourLabel(hour.time)}
            </span>
            <WeatherIcon code={hour.weatherCode} isDay={hour.isDay} className="size-11" />
            <span className="text-lg font-semibold tabular-nums">
              {temp(hour.temperature, unit)}
            </span>
            <span className="flex items-center gap-0.5 text-xs font-medium text-accent">
              <Droplet className="size-3" aria-label="Rain probability" />
              {percent(hour.precipProbability)}
            </span>
          </motion.li>
        ))}
      </ul>
    </Card>
  );
}
