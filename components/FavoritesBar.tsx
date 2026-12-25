"use client";

import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import Flag from "./Flag";
import type { City } from "@/lib/types";

interface Props {
  favorites: City[];
  activeId?: string;
  onSelect: (city: City) => void;
  onRemove: (city: City) => void;
}

export default function FavoritesBar({ favorites, activeId, onSelect, onRemove }: Props) {
  if (!favorites.length) return null;

  return (
    <nav aria-label="Favorite cities">
      <ul className="scroll-thin flex gap-2 overflow-x-auto py-1">
        <AnimatePresence initial={false}>
          {favorites.map((city) => (
            <motion.li
              key={city.id}
              layout
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              className={`chip flex shrink-0 items-center rounded-full text-sm ${
                city.id === activeId ? "ring-2 ring-accent" : ""
              }`}
            >
              <button
                type="button"
                onClick={() => onSelect(city)}
                aria-current={city.id === activeId}
                className="flex items-center gap-2 py-2 pl-3 font-medium"
              >
                <Flag code={city.countryCode} />
                {city.name}
              </button>
              <button
                type="button"
                onClick={() => onRemove(city)}
                aria-label={`Remove ${city.name} from favorites`}
                className="p-2 pr-3 text-soft"
              >
                <X className="size-3.5" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
    </nav>
  );
}
