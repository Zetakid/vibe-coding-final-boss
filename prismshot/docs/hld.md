# High-Level Design (HLD)

**Product:** Prismshot · **Version:** 1.0 · **Date:** 2026-07-06 · **Status:** Reflects Sprints 1–4 (implemented) + Sprints 5–7 (designed)

---

## 1. System context

```mermaid
graph LR
    U[Developer / Browser] --> W[Next.js Web App]
    W --> LS[(localStorage<br/>autosave, theme)]
    W --> SVG[thesvg.org CDN<br/>brand icons]
    W --> GF[Google Fonts<br/>next/font]
    subgraph "Phase 5+"
        W --> API[tRPC API routes]
        API --> PG[(PostgreSQL<br/>Prisma)]
        API --> RD[(Redis<br/>queues, rate limits)]
        API --> S3[(S3 / MinIO<br/>assets, exports)]
        API --> AI[AI providers<br/>pluggable]
    end
```

Today the product is fully client-side: no account, no server round-trip for any core flow. The Phase-5 services attach behind tRPC without changing the editor.

## 2. Repository & module architecture

```
prismshot/                     pnpm + Turborepo monorepo
├─ apps/web                    Next.js 15 App Router — Feature-Sliced Design
│  └─ src/
│     ├─ app/                  routes: / (landing), /editor, /design
│     ├─ widgets/              editor-canvas, playback-bar, present-mode
│     ├─ features/             edit-code, style-card, templates, export-image
│     ├─ entities/snippet/     document model, schema, constants, templates
│     └─ shared/               stores, lib (pure utils), hooks, ui glue
├─ packages/ui                 design system: tokens.css + 16 components
├─ packages/db                 Prisma schema (activated Sprint 5)
└─ docs/                       BRD, HLD, API, DB, design system, sprints
```

**Layer rule (enforced):** imports point downward only — `app → widgets → features → entities → shared`; packages never import from apps. Pure logic (background resolver, frame planner, filename, language detection) lives in `shared/lib` and `entities/*/model` with unit tests.

## 3. Core design: the document

A snippet is one JSON document (`SnippetDoc`, `schemaVersion`-ed, Zod-validated):

```
code · language · themeId · title · chrome · background{type,colors,angle,meshId,imageUrl,noise}
padding · radius · shadow · fontSize · lineNumbers · ligatures · watermark
```

Everything renders from this document; nothing renders from component state. This single decision powers autosave (persist the doc), undo/redo (snapshot the doc), templates (partial doc), animation (derived doc with sliced `code`), exports (render the doc), and future cloud sync + version history (store the doc).

## 4. State architecture

```mermaid
graph TD
    subgraph "editor-store (zustand)"
        DOC[SnippetDoc] --- Z[zundo temporal<br/>burst-grouped undo ≤200]
        DOC --- P[persist → localStorage<br/>skipHydration + manual rehydrate]
    end
    subgraph "animation-store (zustand, ephemeral)"
        AN[progress · playing · cps · loop]
    end
    DOC --> CANVAS[EditorCanvas]
    AN --> CANVAS
    CANVAS -->|derives| DD["displayDoc = doc with code.slice(0, progress×len)"]
```

Editor state is persisted and undoable; playback state is neither — a deliberate separation so scrubbing an animation never pollutes history or storage.

## 5. Rendering pipeline

```mermaid
graph LR
    DOC[SnippetDoc] --> BG["backgroundStyle()<br/>pure resolver"]
    DOC --> SHIKI[Shiki codeToHtml<br/>theme + language]
    BG --> CARD[CodeCard DOM<br/>frame → chrome → code]
    SHIKI --> CARD
    CARD -->|user| OVERLAY[transparent textarea<br/>identical font metrics]
    CARD --> HTI[html-to-image]
    HTI --> PNG[PNG 1–3× / clipboard]
    HTI --> SVGX[SVG]
    HTI -->|frame loop| GIFE[gifenc → GIF]
```

Two properties make this trustworthy: **(1) preview IS the export target** — the same DOM node is captured, so WYSIWYG is guaranteed; **(2) GIF timing is deterministic** — `planFrames()` computes char-steps and per-frame delays (≤120 frames), the exporter drives the animation store step-by-step, awaits a `card-rendered` event after each Shiki repaint, and encodes exact delays — output speed is independent of machine speed.

On-card editing works by overlaying a transparent `<textarea>` with identical font metrics (family/size/line-height/gutter padding) over the highlighted markup; the caret sits on the glyphs while Shiki repaints beneath.

## 6. Design system

`@prismshot/ui`: OKLCH design tokens (dark-first "Darkroom" identity — warm graphite, single amber accent; `.light` override), 16 Radix-based components styled with cva, consumed via Tailwind v4 `@theme inline`. Typography: Instrument Sans + JetBrains Mono via `next/font`. Rules: tokens only (no raw colors in components), visible focus everywhere, `prefers-reduced-motion` honored globally.

## 7. Data model (Phase 5, schema already written)

`packages/db/prisma/schema.prisma`: Better-Auth tables (User/Session/Account/Verification) · Organization + Membership(role) · Project(kind, **document JSON**, soft-delete, publicSlug) · ProjectVersion (immutable snapshots) · Folder (tree) · ShareLink(permission, expiry) · Comment(anchor JSON) · Asset(S3 key only) · Template · Theme(normalized tokens). Full ERD: [database-schema.md](database-schema.md).

## 8. API design (Phase 5+)

tRPC routers: `project` (CRUD, trash, versions), `export` (server image/video jobs via Redis queue), `template`, `theme` (import VS Code/Shiki/Prism), `asset` (presigned S3), `share`, `org`, `ai` (provider-pluggable), `user`. Zod at every boundary; protected/org procedures; REST facade `/api/v1` for the plugin ecosystem in Phase 6. Full contract: [api-design.md](api-design.md).

## 9. Extensibility (Phase 6 plugin SDK)

Registries with typed contracts — `Exporter { id, label, run(doc, node) }`, `ThemeProvider`, `TemplatePack`, `BackgroundGenerator`, `AIProvider`. Built-ins (PNG/SVG/GIF exporters, mesh presets, template pack) already follow these shapes internally, so the SDK formalizes existing seams rather than introducing new ones.

## 10. Cross-cutting concerns

| Concern | Approach |
| ------- | -------- |
| Accessibility | Radix primitives; keyboard map per feature (⌘Z/⇧⌘Z, Space/Esc in present mode); aria-labels on icon buttons; reduced-motion kill-switch in tokens |
| Performance | Shiki lazy-loads grammars; Monaco loads on demand (panel collapsed by default); GIF capped at 120 frames; history capped at 200 entries |
| Error handling | Exports fail soft with console + state reset; brand icons hide on 404; Shiki falls back to plain `<pre>` |
| Security | Client-side image processing; 4 MB upload cap; future: rate limits (Redis), presigned uploads, no service-role keys in client |
| Testing | Vitest unit tests on all pure logic + UI components (36 tests: 11 ui + 25 web); CI gates format/typecheck/test/build; Playwright E2E + visual regression in Sprint 7 |

## 11. Deployment topology

**Now:** static-friendly Next.js app — Vercel or any Node host; `docker compose up` brings Postgres 16 + Redis 7 + MinIO for Phase 5 development. **Phase 5+:** web + API (same Next.js deployment), Postgres, Redis, S3-compatible storage, optional render worker (ffmpeg) for MP4/WebM. Kubernetes manifests planned Sprint 7.

## 12. Key decisions (ADR summary)

Monorepo (Turborepo) · tRPC + Zod · Better Auth · FSD layering · document-as-JSON · DOM-capture rendering with pure style resolvers · client-first (server optional) · registry-based extensibility · MIT. Full rationale: [architecture.md](architecture.md).
