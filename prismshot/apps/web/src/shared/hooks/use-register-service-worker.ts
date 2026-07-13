"use client";

import * as React from "react";

/**
 * Registers `public/sw.js` on mount, in production only. Skipped in dev so
 * the service worker's caching never masks a code change behind a stale
 * cached response while iterating with `next dev`.
 *
 * Registered with an explicit `NEXT_PUBLIC_BASE_PATH` prefix rather than a
 * bare `/sw.js` — `next/link` and the router rewrite basePath into internal
 * navigation automatically, but this is a plain browser API call Next never
 * touches, so when the whole site is served from a sub-path (e.g. GitHub
 * Pages' `/vibe-coding-final-boss/prismshot/`) an unprefixed `/sw.js` would
 * 404 against the domain root instead.
 */
export function useRegisterServiceWorker() {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
    navigator.serviceWorker.register(`${basePath}/sw.js`).catch((err) => {
      console.error("Service worker registration failed", err);
    });
  }, []);
}
