"use client";

import { useSyncExternalStore } from "react";

// Subscribes to a CSS media query, e.g. useMedia("(max-width: 820px)").
export function useMedia(query: string): boolean {
  return useSyncExternalStore(
    (notify) => {
      const m = window.matchMedia(query);
      m.addEventListener("change", notify);
      return () => m.removeEventListener("change", notify);
    },
    () => window.matchMedia(query).matches,
    () => false,
  );
}
