import type { TempUnit } from "./types";

export const toUnit = (celsius: number, unit: TempUnit) =>
  unit === "C" ? celsius : (celsius * 9) / 5 + 32;

export const temp = (celsius: number, unit: TempUnit) => `${Math.round(toUnit(celsius, unit))}°`;

export const percent = (value: number | null) => (value === null ? "—" : `${Math.round(value)}%`);

/** "2026-12-25T14:00" -> "2 PM" */
export function hourLabel(time: string): string {
  const h = Number(time.slice(11, 13));
  return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
}

/** "2026-12-25T07:42" -> "7:42 AM" */
export function clockLabel(time: string): string {
  const h = Number(time.slice(11, 13));
  return `${h % 12 || 12}:${time.slice(14, 16)} ${h < 12 ? "AM" : "PM"}`;
}

const asUtc = (date: string) => new Date(`${date.slice(0, 10)}T00:00:00Z`);

export const weekday = (date: string) =>
  asUtc(date).toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" });

export const longDate = (date: string) =>
  asUtc(date).toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

export const minutesOfDay = (time: string) =>
  Number(time.slice(11, 13)) * 60 + Number(time.slice(14, 16));
