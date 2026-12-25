"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Loader2, LocateFixed, Search, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import Flag from "./Flag";
import { reverseGeocode, searchCities } from "@/lib/api";
import type { City } from "@/lib/types";

type Status = "idle" | "loading" | "done" | "error";

export default function SearchBar({ onSelect }: { onSelect: (city: City) => void }) {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<City[]>([]);
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0);
  const [locating, setLocating] = useState(false);
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  /** Lets a manual search cancel a location lookup that is still pending. */
  const locateRequest = useRef(0);

  // Debounced autocomplete. Aborting the old request stops stale results from winning.
  useEffect(() => {
    const term = query.trim();
    setResults([]);
    setActive(0);
    setMessage(null);
    if (term.length < 2) {
      setStatus("idle");
      return;
    }
    setStatus("loading");
    const controller = new AbortController();
    const timer = window.setTimeout(async () => {
      try {
        setResults(await searchCities(term, controller.signal));
        setStatus("done");
      } catch (err) {
        if (controller.signal.aborted) return;
        setStatus("error");
        setMessage(err instanceof Error ? err.message : "Search failed.");
      }
    }, 300);
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [query]);

  const choose = (city: City) => {
    locateRequest.current++;
    setLocating(false);
    onSelect(city);
    setQuery("");
    setOpen(false);
    inputRef.current?.blur();
  };

  const locate = () => {
    setOpen(false);
    if (!navigator.geolocation) {
      setMessage("Your browser does not support location.");
      return;
    }
    const request = ++locateRequest.current;
    setLocating(true);
    setMessage(null);
    navigator.geolocation.getCurrentPosition(
      async ({ coords }) => {
        const city = await reverseGeocode(coords.latitude, coords.longitude);
        if (request === locateRequest.current) choose(city);
      },
      (err) => {
        if (request !== locateRequest.current) return;
        setLocating(false);
        setMessage(
          err.code === err.PERMISSION_DENIED
            ? "Location access was denied. Allow it in your browser, or search for a city."
            : "Couldn't find your location. Please search for a city instead.",
        );
      },
      { timeout: 10000, maximumAge: 5 * 60 * 1000 },
    );
  };

  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setOpen(false);
      return;
    }
    if (!results.length) return;
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + step + results.length) % results.length);
    } else if (e.key === "Enter") {
      e.preventDefault();
      choose(results[active]);
    }
  };

  const showPanel = open && query.trim().length >= 2;

  return (
    <div className="relative">
      <div className="flex gap-2">
        <div className="chip flex h-11 min-w-0 flex-1 items-center gap-2 rounded-full px-4 focus-within:ring-2 focus-within:ring-accent">
          <Search className="size-5 shrink-0 text-soft" aria-hidden />
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setOpen(true);
              locateRequest.current++;
              setLocating(false);
            }}
            onFocus={() => setOpen(true)}
            onBlur={() => setOpen(false)}
            onKeyDown={onKeyDown}
            placeholder="Search any city…"
            aria-label="Search for a city"
            role="combobox"
            aria-expanded={showPanel}
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              showPanel && results.length ? `${listId}-${active}` : undefined
            }
            autoComplete="off"
            className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-soft"
          />
          {status === "loading" && <Loader2 className="size-4 animate-spin" aria-label="Searching" />}
          {query && (
            <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
              <X className="size-4" />
            </button>
          )}
        </div>
        <button
          type="button"
          onClick={locate}
          disabled={locating}
          className="chip flex h-11 shrink-0 items-center gap-2 rounded-full px-3 text-sm font-semibold sm:px-4"
          aria-label="Use my location"
        >
          {locating ? (
            <Loader2 className="size-5 animate-spin" />
          ) : (
            <LocateFixed className="size-5" />
          )}
          <span className="hidden sm:inline">Use my location</span>
        </button>
      </div>

      <AnimatePresence>
        {showPanel && status !== "idle" && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.98 }}
            transition={{ duration: 0.18 }}
            className="glass absolute inset-x-0 top-full mt-2 overflow-hidden p-1.5"
            style={{ background: "var(--glass-strong)" }}
          >
            <ul id={listId} role="listbox" aria-label="Matching cities">
              {results.map((city, i) => (
                <li
                  key={city.id}
                  id={`${listId}-${i}`}
                  role="option"
                  aria-selected={i === active}
                  // Keep focus on the input so blur doesn't close the list before the click.
                  onMouseDown={(e) => e.preventDefault()}
                  onMouseEnter={() => setActive(i)}
                  onClick={() => choose(city)}
                  className={`flex cursor-pointer items-center gap-3 rounded-2xl px-3 py-2.5 ${
                    i === active ? "bg-track" : ""
                  }`}
                >
                  <Flag code={city.countryCode} />
                  <span className="min-w-0">
                    <span className="block truncate font-semibold">{city.name}</span>
                    <span className="block truncate text-sm text-soft">
                      {[city.region, city.country].filter(Boolean).join(", ")}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
            {status === "loading" && <p className="px-3 py-2.5 text-sm text-soft">Searching…</p>}
            {status === "done" && !results.length && (
              <p className="px-3 py-2.5 text-sm text-soft">
                No cities match “{query.trim()}”. Check the spelling and try again.
              </p>
            )}
            {status === "error" && (
              <p role="alert" className="px-3 py-2.5 text-sm">
                {message}
              </p>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {message && status !== "error" && (
        <p role="alert" className="glass mt-2 flex items-center gap-2 px-4 py-2 text-sm">
          <span className="flex-1">{message}</span>
          <button type="button" onClick={() => setMessage(null)} aria-label="Dismiss">
            <X className="size-4" />
          </button>
        </p>
      )}
    </div>
  );
}
