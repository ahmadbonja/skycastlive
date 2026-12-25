# Skycast

A weather app built with Next.js (App Router), TypeScript, Tailwind CSS, Framer Motion and Lucide.
Data comes from [Open-Meteo](https://open-meteo.com/). No API key is needed.

## Setup

Requires Node.js 20.9 or newer.

```bash
npm install
npm run dev        # http://localhost:3000
```

Other scripts: `npm run build`, `npm start`, `npm run typecheck`.

## Features

- Debounced city autocomplete with flags, region and country (keyboard friendly)
- "Use my location"
- Current conditions, stats, 24-hour and 7-day forecasts, hand-written SVG rain chart
- Weather-driven backgrounds and animated icons
- °C/°F, favorite cities, share link, dark mode (all preferences persist in `localStorage`)
- Skeleton loading, error messages with retry, auto refresh every 10 minutes

## Previewing effects

Force any scene, whatever the real weather is:

`/?scene=clear-day` · `clear-night` · `cloudy` · `rain` · `thunder` · `snow` · `fog`

Add `&wind` for the wind layer (it appears on its own from 30 km/h).

## Structure

```
app/          layout, page, global styles and keyframes
components/   UI; WeatherApp.tsx holds the page state
lib/          api, types, weather codes, formatting, storage, data hook
```

## Notes

- Fetches run in the browser with `cache: "no-store"`.
- Open-Meteo has no reverse geocoding, so "Use my location" sends your coordinates to
  BigDataCloud's free client endpoint to get the city name. If it fails, the app shows
  "My location".
- Flags are loaded from flagcdn.com.
- If your operating system has "reduce motion" turned on, animations are disabled.
- The Inter font is downloaded from Google Fonts at build time, so the first run needs internet.
- Open-Meteo's free API is for non-commercial use; check its terms before commercial deployment.
