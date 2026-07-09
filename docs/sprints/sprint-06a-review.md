# Sprint 6a — Plugin SDK (review)

**Sprint goal:** typed registries for exporters/themes/templates/backgrounds, local plugin loading, docs + example plugin. **Status: ✅ Done.**

## Delivered

- **`packages/plugin-sdk`** — a new workspace package, framework-agnostic (no React/Next/apps dependency), consumed as raw TypeScript source like `@prismshot/ui` (no build step). Exports `PrismshotTheme`, `PrismshotBackground`, `PrismshotTemplate`, `PrismshotExporter`, `PrismshotPlugin`, a generic `Registry<T>`, four singleton registries (`themeRegistry`, `backgroundRegistry`, `templateRegistry`, `exporterRegistry`), and `registerPlugin`/`unregisterPlugin`/`isPluginLoaded`.
- **Collision-safe registration** — `registerPlugin` is idempotent for the plugin that owns an id (safe on HMR/Strict Mode) but throws if a *different* plugin claims an id already taken, so conflicts fail loudly instead of silently overwriting another plugin's contribution.
- **Prismshot's own built-ins load through the same mechanism** — `apps/web/src/shared/lib/plugin-bootstrap.ts` registers the app's defaults as `plugin id: "prismshot-builtin"`, imported once (side effect) from the root layout. Themes round-trip losslessly; solid/gradient backgrounds round-trip; the built-in *templates* are intentionally left out of the registry re-registration (see "Scope decisions" below) — everything else genuinely flows through the plugin path, not a parallel special case.
- **Example plugin** (`packages/plugin-sdk/examples/example-plugin.ts`) — contributes a background and a template that references it. It's loaded live alongside the built-ins, so it's visible in the running app (an extra "Sunset Blaze" swatch and "Sunset post" template card), not a dead sample file.
- **Real read-sites, not just plumbing:**
  - Code inspector's Theme dropdown reads `themeRegistry.list()`.
  - Canvas inspector's Background swatches append any plugin backgrounds after the built-in preset grid.
  - Template gallery appends plugin templates (adapted to a full style with sensible defaults) after the built-in cards.
- **Docs** — `docs/plugin-sdk.md` (how it fits Prismshot's architecture) plus a full API + "write your first plugin" guide in the package's own `README.md`.

## Scope decisions (documented, not silent)

- Built-in **templates** are not re-registered as part of the `prismshot-builtin` plugin. They carry full styling (chrome, padding, shadow, line numbers, ligatures, watermark) that the SDK's intentionally minimal `PrismshotTemplate` (theme + optional background reference) can't represent without losing fidelity on the round trip. A plugin's *own* templates still register and render correctly — the gallery fills in reasonable defaults for the fields a minimal template doesn't specify.
- **Mesh/image backgrounds** aren't modeled by the SDK yet — only solid/gradient. Documented as a v1 scope limit in the package README.
- **Exporters are browser-only** (`run(node: HTMLElement)`) — a server-render pipeline (7c) will need its own shape.
- **Local loading only** — a plugin is a TS module you import and call `registerPlugin` on. No dynamic/sandboxed loading or marketplace yet; that's realistically a 6d-or-later concern once "installing a plugin" needs to mean something at the filesystem/package level.

## Verification

- **Tests:** 7/7 new in `@prismshot/plugin-sdk` (Registry CRUD, collision detection, plugin load/unload idempotency), 55/55 unchanged in `web`, 11/11 unchanged in `@prismshot/ui`.
- **Typecheck:** clean across all three packages.
- **Build:** `next build` succeeds — importantly, this also proves the registries populate correctly during Next's static-generation pass (the editor page is a client component but still gets prerendered at build time, so `themeRegistry.list()` etc. had to run successfully server-side, not just in the browser).
- **Dev server smoke test:** `/`, `/editor`, `/projects` all return 200.
- **Live browser demo:** same sandbox limitation noted in 5c/5d (no root access here to run headless Chromium interactively). Suggested manual check at `localhost:3000/editor`:
  1. Style panel → Theme dropdown → all 21 built-in themes present (proves the registry round-trip).
  2. Canvas inspector (nothing selected) → Background swatches → an extra "Sunset Blaze" gradient swatch appears after the built-in grid, labeled "(plugin)" in its tooltip.
  3. Templates gallery → a "Sunset post (example plugin)" card appears after the 12 built-ins, using the Dracula theme over the Sunset Blaze background.

## Known follow-ups

- Reconcile built-in templates with the registry properly (a richer `PrismshotTemplate` shape, or a documented "extends" pattern) if/when a real third-party template pack shows up and the fidelity gap starts to matter.
- Settings UI to see/enable/disable installed plugins.
- Revisit exporter shape once 7c's server render pipeline exists.
