import { useId } from "react";
import { describeWeather } from "@/lib/weatherCodes";

interface Props {
  code: number;
  isDay?: boolean;
  className?: string;
  /** Set to false when the icon sits next to text that already names the condition. */
  labelled?: boolean;
}

const CLOUD =
  "M19 46C10 46 8 34 17 32C16 22 29 17 34 25C39 17 53 21 50 32C60 32 60 46 49 46Z";

export default function WeatherIcon({ code, isDay = true, className, labelled = true }: Props) {
  const { icon, label } = describeWeather(code);
  const id = useId().replace(/:/g, "");
  const sunFill = `url(#sun-${id})`;
  const cloudFill = `url(#cloud-${id})`;
  const dark = icon === "rain" || icon === "thunder" || icon === "drizzle";

  const sun = (
    <g>
      <circle className="wi-pulse" cx="32" cy="32" r="19" fill="#ffd23f" />
      <g className="wi-spin" stroke="#ffb300" strokeWidth="3.5" strokeLinecap="round">
        {Array.from({ length: 8 }, (_, i) => (
          <line key={i} x1="32" y1="5" x2="32" y2="12" transform={`rotate(${i * 45} 32 32)`} />
        ))}
      </g>
      <circle cx="32" cy="32" r="13" fill={sunFill} />
    </g>
  );

  const moon = (
    <g>
      <circle className="wi-pulse" cx="30" cy="32" r="21" fill="#aebfff" />
      <path d="M36 13A20 20 0 1 0 50 43 17 17 0 0 1 36 13Z" fill="#f3f1d8" />
      {[
        [50, 14, 2],
        [56, 28, 1.4],
        [12, 11, 1.6],
      ].map(([x, y, r], i) => (
        <circle
          key={i}
          className="wi-star"
          style={{ animationDelay: `-${i * 0.8}s`, transformOrigin: `${x}px ${y}px` }}
          cx={x}
          cy={y}
          r={r}
          fill="#fff"
          stroke="#8ea2e0"
          strokeWidth="0.6"
        />
      ))}
    </g>
  );

  const cloud = (
    <path className="wi-float" d={CLOUD} fill={cloudFill} stroke="#8fa3bd" strokeWidth="1" />
  );

  return (
    <svg
      viewBox="0 0 64 64"
      className={`overflow-visible ${className ?? ""}`}
      role={labelled ? "img" : undefined}
      aria-label={labelled ? label : undefined}
      aria-hidden={labelled ? undefined : true}
    >
      <defs>
        <radialGradient id={`sun-${id}`} cx="0.35" cy="0.35" r="0.8">
          <stop offset="0" stopColor="#fff2a8" />
          <stop offset="1" stopColor="#ffb300" />
        </radialGradient>
        <linearGradient id={`cloud-${id}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor={dark ? "#d7e0ec" : "#ffffff"} />
          <stop offset="1" stopColor={dark ? "#8796ad" : "#c5d4e8"} />
        </linearGradient>
      </defs>

      {icon === "clear" && (isDay ? sun : moon)}

      {icon === "partly" && (
        <>
          <g transform="translate(14 -6) scale(.8)">{isDay ? sun : moon}</g>
          <g transform="translate(-3 4)">{cloud}</g>
        </>
      )}

      {icon === "cloudy" && (
        <>
          <g transform="translate(14 -4) scale(.75)" opacity="0.7">
            <path className="wi-float-slow" d={CLOUD} fill="#aebed4" />
          </g>
          {cloud}
        </>
      )}

      {icon === "fog" && (
        <>
          <g transform="translate(0 -9)">{cloud}</g>
          {[43, 50, 57].map((y, i) => (
            <line
              key={y}
              className="wi-fog"
              style={{ animationDelay: `-${i}s` }}
              x1="14"
              y1={y}
              x2="50"
              y2={y}
              stroke="#9fb0c4"
              strokeWidth="3.5"
              strokeLinecap="round"
            />
          ))}
        </>
      )}

      {(icon === "rain" || icon === "drizzle" || icon === "snow" || icon === "thunder") && (
        <g transform="translate(0 -8)">{cloud}</g>
      )}

      {(icon === "rain" || icon === "drizzle") &&
        [22, 33, 44].map((x, i) => (
          <line
            key={x}
            className="wi-drop"
            style={{ animationDelay: `-${i * 0.37}s` }}
            x1={x}
            y1="43"
            x2={x - 2}
            y2={icon === "rain" ? 50 : 46}
            stroke="#3b9cff"
            strokeWidth="3"
            strokeLinecap="round"
          />
        ))}

      {icon === "snow" &&
        [21, 33, 45].map((x, i) => (
          <g
            key={x}
            className="wi-flake"
            style={{ animationDelay: `-${i * 0.9}s` }}
            stroke="#6fbdf2"
            strokeWidth="1.8"
            strokeLinecap="round"
          >
            <path d={`M${x} 42v9M${x - 4} 44.200l8 4.600M${x - 4} 48.800l8-4.600`} />
          </g>
        ))}

      {icon === "thunder" && (
        <>
          <path
            className="wi-bolt"
            d="M35 34 24 48h7l-4 13 15-18h-8l5-9Z"
            fill="#ffd023"
            stroke="#e59a00"
            strokeWidth="1"
          />
          {[19, 47].map((x, i) => (
            <line
              key={x}
              className="wi-drop"
              style={{ animationDelay: `-${i * 0.5}s` }}
              x1={x}
              y1="42"
              x2={x - 2}
              y2="48"
              stroke="#3b9cff"
              strokeWidth="3"
              strokeLinecap="round"
            />
          ))}
        </>
      )}
    </svg>
  );
}
