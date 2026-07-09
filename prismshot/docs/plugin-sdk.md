# Plugin SDK

`packages/plugin-sdk` is the formal version of the "everything pluggable via registries" idea from [architecture.md](architecture.md) (ADR 9). It has no dependency on React, Next.js, or any `apps/*` type — the same plugin shape is meant to outlive the web app and eventually back the CLI/GitHub Action work in roadmap phase 6d.

Full API reference and a "write your first plugin" walkthrough live in the package itself: [`packages/plugin-sdk/README.md`](../packages/plugin-sdk/README.md). This page covers how it fits into Prismshot specifically.

## The model

A **plugin** (`PrismshotPlugin`) is a plain object with an id/name/version and up to four arrays: `themes`, `backgrounds`, `templates`, `exporters`. `registerPlugin(plugin)` loads it into four typed, in-memory **registries** (`themeRegistry`, `backgroundRegistry`, `templateRegistry`, `exporterRegistry`), each a simple `get`/`has`/`list` map keyed by item id. Registration is idempotent per plugin id and throws on a genuine id collision between two different plugins, so a broken plugin fails loudly instead of silently overwriting a built-in.

## Prismshot's own built-ins are a plugin too

`apps/web/src/shared/lib/plugin-bootstrap.ts` registers Prismshot's defaults through the exact same `registerPlugin` call any third-party plugin would use, imported once (for its side effect) from the root layout:

- **Themes** round-trip losslessly — the app's `ThemeOption` shape and the SDK's `PrismshotTheme` shape are already identical.
- **Backgrounds** round-trip for solid/gradient presets only. Mesh and image backgrounds stay a Prismshot-native concept for now; the SDK doesn't model them yet (documented in the package README's "Scope" section).
- **Templates** are deliberately *not* re-registered as the built-in plugin — the app's built-in templates carry full styling (chrome, padding, shadow, line numbers, ...) that the SDK's intentionally minimal `PrismshotTemplate` (theme + optional background reference) can't represent without losing fidelity. A plugin's *own* templates still flow through the registry normally; `features/templates/template-gallery.tsx` adapts them with sensible style defaults when it renders them alongside the built-ins.

## Where the registries are read

- `features/style-card/inspector.tsx` — the code element's Theme dropdown reads `themeRegistry.list()`; the canvas Background swatches append any plugin-contributed backgrounds after the built-in preset grid.
- `features/templates/template-gallery.tsx` — appends plugin-contributed templates (adapted to a full style) after the built-in template cards.

## Example plugin

`packages/plugin-sdk/examples/example-plugin.ts` contributes one background and one template that references it — registered by `plugin-bootstrap.ts` alongside the built-ins, so it's visible live in the running app (a "Sunset Blaze" background swatch and a "Sunset post" template card), not just a dead code sample.

## Scope and follow-ups

- **Local loading only.** A plugin is a TypeScript module you import and call `registerPlugin` on — there's no dynamic loading, sandboxing, or remote marketplace yet. That's tracked for later, likely alongside the 6d CLI/GitHub Action work where "install a plugin" needs to mean something at the filesystem/package level, not just "import a module."
- **Exporters are browser-only** (`run(node: HTMLElement)`). A server-side render pipeline (7c) will need a different exporter shape — the interface will likely need to branch or gain a second `PrismshotServerExporter` type when that phase starts.
- **No UI for installing/removing plugins yet** — everything here is wired at the code level. A settings surface for enabling/disabling plugins is a reasonable follow-up once there's more than one real plugin to manage.
