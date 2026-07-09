# Architecture

## Decisions (ADR summary)

| # | Decision | Rationale |
| - | -------- | --------- |
| 1 | **pnpm + Turborepo monorepo** | The plugin SDK, renderer, themes, and UI must ship as independent packages. Turborepo gives cached, dependency-aware task running. |
| 2 | **Next.js App Router as the only app** | Server components for galleries/dashboards, client components for the editor. API routes host tRPC and the server-side render pipeline. |
| 3 | **tRPC over REST internally** | End-to-end type safety with Zod at the boundary. A thin REST facade is added later for the public/plugin API (Phase 6). |
| 4 | **Better Auth** | TypeScript-first; organizations, magic links, and OAuth match the collaboration requirements without custom adapter work. |
| 5 | **Feature-Sliced Design inside `apps/web`** | Enforced layer direction: `app → widgets → features → entities → shared`. Lower layers never import upward. Keeps the editor, exporter, and dashboard independently testable. |
| 6 | **Design system as a package (`@prismshot/ui`)** | Tokens are plain CSS variables; components are shadcn-style (Radix + cva) and owned by us, not vendored per-app. Dark theme is the `:root` default. |
| 7 | **Document = versioned JSON scene graph** | A project is a JSON document (`schemaVersion`d) describing frames, code nodes, styles, and the animation timeline. Enables version history, snapshots, templates, and real-time collaboration (CRDT-ready) with one model. |
| 8 | **Rendering is isomorphic** | The same scene-graph renderer runs on Canvas/SVG in the browser (live preview, PNG/SVG export) and on the server (Satori/resvg or Playwright) for batch/social exports and video frames. |
| 9 | **Everything pluggable via registries** | Exporters, themes, background generators, animation presets, and AI providers register through typed registries — the Phase 6 plugin SDK formalizes the same interfaces. |
| 10 | **MIT license** | Maximum adoption; no copyleft friction for self-hosters. |

## Module map

```
apps/
  web/                # Next.js app — FSD layers: app, widgets, features, entities, shared
packages/
  ui/                 # Design system: tokens.css + component library (this phase)
  db/                 # Prisma schema + client (schema now, activated Phase 5)
  renderer/           # Scene graph → Canvas/SVG/PNG (Phase 2)
  themes/             # Syntax theme engine + built-ins (Phase 3)
  animation/          # Timeline, keyframes, easing (Phase 4)
  plugin-sdk/         # Public plugin interfaces (Phase 6)
```

## Rendering pipeline (target)

```
Document (JSON scene graph)
  → layout pass (measure code, chrome, captions)
  → paint pass  (Canvas 2D for preview · SVG for vector export)
  → export
      client:  PNG/JPEG (canvas), SVG, clipboard
      server:  PDF, batch, social presets, MP4/GIF/WebM (frame sequence → ffmpeg)
```

## State management

- **Zustand** stores per feature slice (editor, timeline, workspace), with undo/redo via a command-pattern history middleware.
- Server state through tRPC + TanStack Query with optimistic updates.
- The editor document is the single source of truth; UI state (selection, zoom) lives outside it and is never persisted.

## Layer rules (enforced by review now, ESLint boundaries later)

1. `packages/*` never import from `apps/*`.
2. Within `apps/web/src`: imports only point downward (`app → widgets → features → entities → shared`).
3. `@prismshot/ui` is presentation-only — no data fetching, no business logic.
