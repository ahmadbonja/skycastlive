"use client";

import { useCallback, useEffect, useState } from "react";
import { fetchForecast } from "./api";
import type { City, Forecast } from "./types";

const REFRESH_MS = 10 * 60 * 1000;

interface State {
  cityId: string | null;
  forecast: Forecast | null;
  error: string | null;
}

export function useForecast(city: City | null) {
  const [state, setState] = useState<State>({ cityId: null, forecast: null, error: null });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!city) return;
    const controller = new AbortController();

    const run = async () => {
      try {
        const forecast = await fetchForecast(city, controller.signal);
        setState({ cityId: city.id, forecast, error: null });
      } catch (err) {
        if (controller.signal.aborted) return;
        const error = err instanceof Error ? err.message : "Could not load the weather.";
        // A failed background refresh keeps the data already on screen.
        setState((prev) => ({
          cityId: city.id,
          forecast: prev.cityId === city.id ? prev.forecast : null,
          error,
        }));
      }
    };

    void run();
    const timer = window.setInterval(run, REFRESH_MS);
    return () => {
      controller.abort();
      window.clearInterval(timer);
    };
  }, [city, attempt]);

  const retry = useCallback(() => {
    setState({ cityId: null, forecast: null, error: null });
    setAttempt((n) => n + 1);
  }, []);

  const isCurrent = city !== null && state.cityId === city.id;
  return {
    forecast: isCurrent ? state.forecast : null,
    error: isCurrent ? state.error : null,
    loading: !isCurrent,
    retry,
  };
}
