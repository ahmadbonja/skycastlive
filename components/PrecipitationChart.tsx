"use client";

import { motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import Card from "./Card";
import { hourLabel, percent } from "@/lib/format";
import type { HourPoint } from "@/lib/types";

const HEIGHT = 230;
const PAD = { top: 16, right: 12, bottom: 28, left: 40 };

/** Hand-written SVG area chart of rain probability for the next 24 hours. */
export default function PrecipitationChart({ hours }: { hours: HourPoint[] }) {
  const box = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(600);
  const [active, setActive] = useState<number | null>(null);

  // Draw at the real pixel width so text is never stretched.
  useEffect(() => {
    if (!box.current) return;
    const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
    observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  const hasData = hours.some((h) => h.precipProbability !== null);
  const innerW = Math.max(width - PAD.left - PAD.right, 1);
  const innerH = HEIGHT - PAD.top - PAD.bottom;
  const x = (i: number) => PAD.left + (i / Math.max(hours.length - 1, 1)) * innerW;
  const y = (value: number) => PAD.top + innerH - (value / 100) * innerH;
  const values = hours.map((h) => h.precipProbability ?? 0);

  // Smooth curve with horizontal tangents, so it never overshoots 0% or 100%.
  const line = values
    .map((v, i) => {
      if (i === 0) return `M${x(0)} ${y(v)}`;
      const mid = (x(i - 1) + x(i)) / 2;
      return `C${mid} ${y(values[i - 1])} ${mid} ${y(v)} ${x(i)} ${y(v)}`;
    })
    .join("");
  const area = `${line}L${x(hours.length - 1)} ${y(0)}L${x(0)} ${y(0)}Z`;
  const labelEvery = width < 420 ? 6 : 4;
  const shown = active === null ? null : hours[active];

  const pick = (clientX: number) => {
    const rect = box.current!.getBoundingClientRect();
    const i = Math.round(((clientX - rect.left - PAD.left) / innerW) * (hours.length - 1));
    setActive(Math.max(0, Math.min(hours.length - 1, i)));
  };

  return (
    <Card label="Rain probability chart" delay={0.2}>
      <div className="flex flex-wrap items-baseline justify-between gap-2">
        <h3 className="font-semibold">Rain probability, next 24 hours</h3>
        <p className="text-sm text-soft tabular-nums" aria-live="polite">
          {shown
            ? `${hourLabel(shown.time)}: ${percent(shown.precipProbability)}`
            : "Hover or use arrow keys"}
        </p>
      </div>

      <div
        ref={box}
        className="mt-3 touch-pan-y"
        tabIndex={0}
        role="group"
        aria-label="Chart. Use left and right arrow keys to read each hour."
        onPointerMove={(e) => pick(e.clientX)}
        onPointerDown={(e) => pick(e.clientX)}
        onPointerLeave={() => setActive(null)}
        onBlur={() => setActive(null)}
        onKeyDown={(e) => {
          if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
          e.preventDefault();
          const step = e.key === "ArrowRight" ? 1 : -1;
          setActive((i) => Math.max(0, Math.min(hours.length - 1, i === null ? 0 : i + step)));
        }}
      >
        {!hasData ? (
          <p className="grid h-48 place-items-center text-soft">
            No rain probability data for this location.
          </p>
        ) : (
          <svg width="100%" height={HEIGHT} viewBox={`0 0 ${width} ${HEIGHT}`} aria-hidden>
            <defs>
              <linearGradient id="rain-area" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0" stopColor="#2f9bf0" stopOpacity="0.75" />
                <stop offset="1" stopColor="#2f9bf0" stopOpacity="0.05" />
              </linearGradient>
            </defs>

            {[0, 25, 50, 75, 100].map((tick) => (
              <g key={tick}>
                <line x1={PAD.left} x2={width - PAD.right} y1={y(tick)} y2={y(tick)} stroke="var(--track)" />
                <text x={PAD.left - 8} y={y(tick) + 4} textAnchor="end" fontSize="11" fill="var(--ink-soft)">
                  {tick}%
                </text>
              </g>
            ))}

            {hours.map((h, i) =>
              i % labelEvery === 0 ? (
                <text key={h.time} x={x(i)} y={HEIGHT - 6} textAnchor="middle" fontSize="11" fill="var(--ink-soft)">
                  {i === 0 ? "Now" : hourLabel(h.time)}
                </text>
              ) : null,
            )}

            <motion.path
              d={area}
              fill="url(#rain-area)"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 0.7 }}
            />
            <motion.path
              d={line}
              fill="none"
              stroke="#1d86e0"
              strokeWidth="3"
              strokeLinecap="round"
              initial={{ pathLength: 0 }}
              animate={{ pathLength: 1 }}
              transition={{ duration: 1.5, delay: 0.3, ease: "easeInOut" }}
            />

            {active !== null && (
              <g>
                <line x1={x(active)} x2={x(active)} y1={PAD.top} y2={y(0)} stroke="var(--ink)" strokeOpacity=".4" />
                <circle cx={x(active)} cy={y(values[active])} r="5" fill="#fff" stroke="#1d86e0" strokeWidth="3" />
              </g>
            )}
          </svg>
        )}
      </div>
    </Card>
  );
}
