"use client";

import * as React from "react";

const STORAGE_KEY = "prismshot:theme";
type AppTheme = "dark" | "light";

/**
 * App-wide theme. Dark is the default; `.light` on <html> opts into light.
 * The class itself is applied by an inline script in the root layout (runs on
 * every route, before paint) — this hook just mirrors the already-applied
 * class into React state for the toggle button, so it never fights the
 * bootstrap script or flashes the wrong theme.
 */
export function useAppTheme() {
  const [theme, setTheme] = React.useState<AppTheme>("dark");

  React.useEffect(() => {
    setTheme(document.documentElement.classList.contains("light") ? "light" : "dark");
  }, []);

  const toggle = React.useCallback(() => {
    setTheme((prev) => {
      const next: AppTheme = prev === "dark" ? "light" : "dark";
      localStorage.setItem(STORAGE_KEY, next);
      document.documentElement.classList.toggle("light", next === "light");
      return next;
    });
  }, []);

  return { theme, toggle };
}
