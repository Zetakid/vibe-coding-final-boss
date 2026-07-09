"use client";

import { useRegisterServiceWorker } from "@/shared/hooks/use-register-service-worker";

/** Renders nothing — just mounts the service worker registration effect from the (server) root layout. */
export function ServiceWorkerRegistrar() {
  useRegisterServiceWorker();
  return null;
}
