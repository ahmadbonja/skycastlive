"use client";

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { memo, useEffect, useState, type CSSProperties } from "react";
import type { Scene } from "@/lib/types";

interface Props {
  scene: Scene;
  night: boolean;
  windy: boolean;
  dimmed: boolean;
}

/** Stable pseudo-random number in [0, 1), so particles don't jump between renders. */
const rand = (i: number, salt: number) => {
  const x = Math.sin(i * 127.1 + salt * 311.7) * 43758.5453;
  return x - Math.floor(x);
};
const range = (n: number) => Array.from({ length: n }, (_, i) => i);

const GRADIENTS: Record<Scene, { day: string; night: string }> = {
  "clear-day": {
    day: "linear-gradient(180deg,#3f9be8 0%,#82c4f5 48%,#d6efff 100%)",
    night: "linear-gradient(180deg,#3f9be8 0%,#82c4f5 48%,#d6efff 100%)",
  },
  "clear-night": {
    day: "linear-gradient(180deg,#050b1f 0%,#0f1f45 55%,#24386b 100%)",
    night: "linear-gradient(180deg,#050b1f 0%,#0f1f45 55%,#24386b 100%)",
  },
  cloudy: {
    day: "linear-gradient(180deg,#8fa6bd 0%,#bccbda 50%,#e3eaf1 100%)",
    night: "linear-gradient(180deg,#121a29 0%,#273348 55%,#414e65 100%)",
  },
  rain: {
    day: "linear-gradient(180deg,#27313f 0%,#3f4d5f 55%,#5b6b7e 100%)",
    night: "linear-gradient(180deg,#0e131d 0%,#202a39 55%,#354254 100%)",
  },
  thunder: {
    day: "linear-gradient(180deg,#07080f 0%,#171a2a 55%,#2c2f45 100%)",
    night: "linear-gradient(180deg,#050509 0%,#11131f 55%,#232538 100%)",
  },
  snow: {
    day: "linear-gradient(180deg,#8db8dc 0%,#c4def1 50%,#f1f8ff 100%)",
    night: "linear-gradient(180deg,#14213a 0%,#2c4264 55%,#587195 100%)",
  },
  fog: {
    day: "linear-gradient(180deg,#98a3ad 0%,#bfc6cc 50%,#dde1e4 100%)",
    night: "linear-gradient(180deg,#1b2027 0%,#333a43 55%,#515963 100%)",
  },
};

function WeatherEffects({ scene, night, windy, dimmed }: Props) {
  const gradient = GRADIENTS[scene][night ? "night" : "day"];

  return (
    <div aria-hidden className="pointer-events-none fixed inset-0 overflow-hidden">
      <AnimatePresence initial={false}>
        <motion.div
          key={`${scene}-${night}`}
          className="absolute inset-0"
          style={{ background: gradient }}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 1.2 }}
        >
          {scene === "clear-day" && <Sunshine />}
          {scene === "clear-night" && <NightSky />}
          {scene === "cloudy" && <Clouds count={8} color={night ? "#8593ad" : "#ffffff"} />}
          {scene === "rain" && (
            <>
              <Clouds count={6} color="#1b2432" />
              <Rain count={110} />
            </>
          )}
          {scene === "thunder" && (
            <>
              <Clouds count={7} color="#05060b" />
              <Rain count={140} />
              <Lightning />
            </>
          )}
          {scene === "snow" && (
            <>
              <Clouds count={4} color="#ffffff" />
              <Snow count={80} />
            </>
          )}
          {scene === "fog" && <Fog color={night ? "150,160,175" : "245,247,249"} />}
        </motion.div>
      </AnimatePresence>
      {windy && <Wind />}
      <div
        className="absolute inset-0 transition-colors duration-700"
        style={{ backgroundColor: dimmed ? "rgb(2 6 18 / 0.66)" : "transparent" }}
      />
    </div>
  );
}

export default memo(WeatherEffects);

function Sunshine() {
  return (
    <>
      <div className="absolute -top-24 -right-24 size-[26rem]">
        <div
          className="sun-rays absolute inset-0 rounded-full opacity-50"
          style={{
            background:
              "repeating-conic-gradient(rgb(255 244 190 / .75) 0 7deg, transparent 7deg 24deg)",
            maskImage: "radial-gradient(circle, #000 20%, transparent 68%)",
          }}
        />
        <div
          className="sun-halo absolute inset-16 rounded-full"
          style={{
            background: "radial-gradient(circle, rgb(255 226 120 / .95) 20%, transparent 70%)",
          }}
        />
        <div
          className="absolute inset-[9.5rem] rounded-full"
          style={{
            background: "radial-gradient(circle, #fffbe0, #ffd54a)",
            boxShadow: "0 0 80px 30px rgb(255 213 74 / .6)",
          }}
        />
      </div>
      <Clouds count={3} color="#ffffff" />
    </>
  );
}

function NightSky() {
  return (
    <>
      {range(120).map((i) => {
        const size = 1 + rand(i, 1) * 2;
        return (
          <span
            key={i}
            className="star"
            style={{
              left: `${rand(i, 2) * 100}%`,
              top: `${rand(i, 3) * 85}%`,
              width: size,
              height: size,
              animationDuration: `${2 + rand(i, 4) * 4}s`,
              animationDelay: `-${rand(i, 5) * 6}s`,
            }}
          />
        );
      })}
      <span className="shooting-star" />
      <div
        className="moon-glow absolute top-24 right-3 size-14 rounded-full"
        style={{
          background: "radial-gradient(circle at 35% 35%, #fffef4, #cfd8ee)",
          boxShadow: "0 0 60px 22px rgb(190 210 255 / .35)",
        }}
      />
    </>
  );
}

function Clouds({ count, color }: { count: number; color: string }) {
  return (
    <>
      {range(count).map((i) => {
        const duration = 70 + rand(i, 7) * 80;
        return (
          <div
            key={i}
            className="cloud-drift"
            style={{
              top: `${rand(i, 6) * 55 - 6}%`,
              opacity: 0.3 + rand(i, 8) * 0.4,
              animationDuration: `${duration}s`,
              animationDelay: `-${(duration * (i + rand(i, 9))) / count}s`,
            }}
          >
            <svg
              viewBox="0 0 200 100"
              width={220 + rand(i, 10) * 220}
              style={{ filter: "blur(5px)" }}
            >
              <path
                fill={color}
                d="M40 85C15 85 8 55 34 49C28 28 62 14 77 34C85 4 141 6 143 43C172 30 196 60 173 76C167 84 155 85 145 85Z"
              />
            </svg>
          </div>
        );
      })}
    </>
  );
}

function Rain({ count }: { count: number }) {
  return (
    <>
      {range(count).map((i) => (
        <span
          key={i}
          className="raindrop"
          style={{
            left: `${rand(i, 11) * 112}%`,
            height: 40 + rand(i, 12) * 50,
            opacity: 0.25 + rand(i, 13) * 0.55,
            animationDuration: `${0.55 + rand(i, 14) * 0.5}s`,
            animationDelay: `-${rand(i, 15) * 2}s`,
            rotate: "3deg",
          }}
        />
      ))}
      {range(24).map((i) => (
        <span
          key={`s${i}`}
          className="splash"
          style={{
            left: `${rand(i, 16) * 100}%`,
            bottom: `${rand(i, 17) * 4}%`,
            animationDuration: `${0.8 + rand(i, 18)}s`,
            animationDelay: `-${rand(i, 19) * 2}s`,
          }}
        />
      ))}
    </>
  );
}

function Snow({ count }: { count: number }) {
  return (
    <>
      {range(count).map((i) => {
        const size = 3 + rand(i, 21) * 7;
        const duration = 7 + rand(i, 22) * 9;
        return (
          <span
            key={i}
            className="snow-fall"
            style={{
              left: `${rand(i, 23) * 100}%`,
              animationDuration: `${duration}s`,
              animationDelay: `-${rand(i, 24) * duration}s`,
            }}
          >
            <span
              className="snow-flake"
              style={{
                width: size,
                height: size,
                opacity: 0.55 + rand(i, 25) * 0.45,
                animationDuration: `${1.8 + rand(i, 26) * 2.5}s`,
              }}
            />
          </span>
        );
      })}
    </>
  );
}

/**
 * Random double flashes with a forked bolt. Gaps of at least 3 s keep it well below
 * the flash rate that is risky for photosensitive visitors.
 */
function Lightning() {
  const reduceMotion = useReducedMotion();
  const [strike, setStrike] = useState<{ id: number; x: number } | null>(null);

  useEffect(() => {
    if (reduceMotion) return;
    let timer: number;
    let id = 0;
    const schedule = (delay: number) => {
      timer = window.setTimeout(() => {
        setStrike({ id: ++id, x: 8 + Math.random() * 80 });
        schedule(3000 + Math.random() * 5000);
      }, delay);
    };
    schedule(900);
    return () => window.clearTimeout(timer);
  }, [reduceMotion]);

  if (!strike) return null;

  return (
    <div key={strike.id}>
      <motion.div
        className="absolute inset-0 bg-indigo-100"
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.6, 0.05, 0.4, 0] }}
        transition={{ duration: 0.8, times: [0, 0.08, 0.25, 0.4, 1] }}
      />
      <motion.svg
        viewBox="0 0 100 300"
        className="absolute top-0 h-[60vh] w-32"
        style={{ left: `${strike.x}%`, filter: "drop-shadow(0 0 12px #b9c4ff)" } as CSSProperties}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 1, 0.2, 1, 0] }}
        transition={{ duration: 0.8, times: [0, 0.08, 0.25, 0.4, 1] }}
      >
        <path
          d="M55 0 40 80 62 88 34 170 55 176 25 300M42 125 70 165 66 205"
          fill="none"
          stroke="#f4f6ff"
          strokeWidth="3"
          strokeLinejoin="round"
        />
      </motion.svg>
    </div>
  );
}

function Fog({ color }: { color: string }) {
  return (
    <>
      {[8, 32, 56, 76].map((top, i) => (
        <div
          key={top}
          className="fog-bank"
          style={{
            top: `${top}%`,
            background: `radial-gradient(ellipse at 30% 50%, rgb(${color}) 0%, transparent 45%), radial-gradient(ellipse at 70% 40%, rgb(${color}) 0%, transparent 40%)`,
            animationDuration: `${14 + i * 5}s`,
            animationDelay: `-${i * 7}s`,
            animationDirection: i % 2 ? "alternate-reverse" : "alternate",
          }}
        />
      ))}
    </>
  );
}

function Wind() {
  return (
    <>
      {range(14).map((i) => (
        <span
          key={i}
          className="wind-line"
          style={{
            top: `${5 + rand(i, 31) * 85}%`,
            width: `${12 + rand(i, 32) * 20}vw`,
            animationDuration: `${1.6 + rand(i, 33) * 2}s`,
            animationDelay: `-${rand(i, 34) * 4}s`,
          }}
        />
      ))}
      {range(9).map((i) => (
        <span
          key={`l${i}`}
          className="leaf"
          style={{
            top: `${35 + rand(i, 35) * 55}%`,
            animationDuration: `${4 + rand(i, 36) * 4}s`,
            animationDelay: `-${rand(i, 37) * 8}s`,
          }}
        />
      ))}
      <Tree className="left-0 h-52 sm:h-64" />
      <Tree className="right-2 h-40 sm:h-52" />
    </>
  );
}

function Tree({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 120 200" className={`absolute bottom-0 overflow-visible ${className}`}>
      <g className="tree" fill="#1d3a2f" opacity="0.75">
        <path d="M55 200 58 90h6l5 110z" fill="#2c2620" />
        <circle cx="62" cy="62" r="40" />
        <circle cx="36" cy="88" r="28" />
        <circle cx="88" cy="86" r="30" />
      </g>
    </svg>
  );
}
