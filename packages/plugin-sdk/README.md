# @prismshot/plugin-sdk

Public interfaces for extending Prismshot with themes, backgrounds, templates, and exporters, plus the typed registries the app reads from. No build step — consumed as TypeScript source, same as `@prismshot/ui`.

This package has zero dependency on React, Next.js, or any `apps/*` type, so the same plugin shape can eventually back non-web integrations (CLI, GitHub Action — see `docs/roadmap.md` 6d) as well as the web app.

## Writing a plugin

A plugin is a plain object matching `PrismshotPlugin`. Every field except `id`, `name`, and `version` is optional — contribute only what you need.

```ts
import type { PrismshotPlugin } from "@prismshot/plugin-sdk";

export const myPlugin: PrismshotPlugin = {
  id: "my-company-pack",
  name: "My Company Pack",
  version: "1.0.0",
  themes: [{ id: "my-theme", label: "My Theme", kind: "dark" }],
  backgrounds: [{ id: "my-bg", label: "My Background", type: "gradient", color: "#000", from: "#111", to: "#222", angle: 135 }],
  templates: [{ id: "my-template", name: "My Template", description: "...", category: "social", themeId: "my-theme", backgroundId: "my-bg" }],
  exporters: [{ id: "my-exporter", label: "My Exporter", extension: "pdf", run: async (node) => ({ blob: await renderToPdf(node), filenameBase: "export" }) }],
};
```

## Loading a plugin

```ts
import { registerPlugin } from "@prismshot/plugin-sdk";
import { myPlugin } from "./my-plugin";

registerPlugin(myPlugin);
```

`registerPlugin` is idempotent per plugin `id` — calling it more than once (React Strict Mode, HMR) is safe. Registering an id that another plugin already owns throws, so collisions fail loudly instead of silently overwriting someone else's contribution.

See `examples/example-plugin.ts` for a complete, working plugin, and `apps/web/src/shared/lib/plugin-bootstrap.ts` for how the web app loads its own built-ins through the exact same mechanism — Prismshot's defaults are just the first plugin loaded, not a special case.

## Reading the registries

```ts
import { themeRegistry, backgroundRegistry, templateRegistry, exporterRegistry } from "@prismshot/plugin-sdk";

themeRegistry.list(); // PrismshotTheme[]
backgroundRegistry.get("sunset-blaze"); // PrismshotBackground | undefined
```

## Scope (v1)

- Local loading only — a plugin is a TypeScript module you import and register yourself. No remote marketplace, no dynamic/sandboxed loading yet (tracked for a later phase alongside 6d's CLI/GitHub Action work).
- `PrismshotExporter.run` is browser-only (takes a live `HTMLElement`). A server-side render pipeline (7c) will need its own exporter shape.
- `PrismshotBackground` covers solid/gradient only — mesh and image backgrounds stay a Prismshot-native concept for now; a plugin can still ship a solid/gradient approximation.
