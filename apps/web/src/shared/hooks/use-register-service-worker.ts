"use client";

import * as React from "react";

/**
 * Registers `public/sw.js` on mount, in production only. Skipped in dev so
 * the service worker's caching never masks a code change behind a stale
 * cached response while iterating with `next dev`.
 */
export function useRegisterServiceWorker() {
  React.useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (typeof navigator === "undefined" || !("serviceWorker" in navigator)) return;
    navigator.serviceWorker.register("/sw.js").catch((err) => {
      console.error("Service worker registration failed", err);
    });
  }, []);
}
