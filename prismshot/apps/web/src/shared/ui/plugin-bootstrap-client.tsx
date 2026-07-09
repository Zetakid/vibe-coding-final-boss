"use client";

import "@/shared/lib/plugin-bootstrap";

/**
 * Renders nothing — mounted purely to force `plugin-bootstrap.ts`'s
 * `registerPlugin(...)` side effects to run inside the CLIENT module graph,
 * not just the server's.
 *
 * `plugin-bootstrap.ts` was previously imported only from the root layout
 * (a Server Component). Next.js's App Router bundles Server Components and
 * Client Components as separate module graphs, each with its own instance
 * of `@prismshot/plugin-sdk`'s module-scoped `themeRegistry` /
 * `backgroundRegistry` singletons — registering themes into the *server's*
 * copy never touched the *client's* copy. Every client-side reader (e.g.
 * the inspector's Theme dropdown, which calls `themeRegistry.list()`) saw
 * an empty, never-registered registry and rendered zero options.
 *
 * Mounted from the root layout alongside `ServiceWorkerRegistrar`, using the
 * same "invisible client component for a module-load side effect" pattern —
 * that render is what makes Next.js include this module (and therefore the
 * `plugin-bootstrap` import) in the client bundle at all.
 */
export function PluginBootstrapClient() {
  return null;
}
