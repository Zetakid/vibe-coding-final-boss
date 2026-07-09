# Roadmap

## Completed

| Sprint | Scope | Status |
| ------ | ----- | ------ |
| **1** | Architecture, monorepo, design system, component library, docs baseline | ✅ Done |
| **2** | Code editor (Monaco + on-card), code cards (window/terminal/editor chrome), PNG export, clipboard | ✅ Done |
| **3a** | On-card editing, rename + language autodetect + icons, light theme, autosave | ✅ Done |
| **3b** | Template gallery, background engine (mesh, grain, images, custom colors), SVG export | ✅ Done |
| **4** | Typing animation, playback controls, deterministic GIF export, presentation mode | ✅ Done |

## Remaining — sprint plan with estimates

Estimates assume the working model used so far: one focused build session per sprint (AI-driven implementation, verified in sandbox, demoed live), plus product-owner time for installs, env setup, and review. A traditional solo-developer equivalent is given for comparison.

Priority (product owner decision, 2026-07-06): **complete the local product first** — everything runnable on one machine with no accounts or servers. Cloud, collaboration, and deployment move to the final phase.

### Local product (first)

| Sprint | Scope | Session estimate | Solo-dev equivalent |
| ------ | ----- | ---------------- | ------------------- |
| **5a** | Local workspace: multiple projects (local storage), dashboard with previews, new/open/rename/duplicate, trash & restore, JSON import/export | ✅ Done | — |
| **5b** | Multi-element slides (Snappify-Team parity core): element system — multiple code cards, text, arrows, images per slide; slide list, reorder, speaker notes, presenter view | 2 sessions | 3–4 weeks |
| **5c** | Canvas UX parity: snapping guidelines, multi-selection, export selected element, custom canvas sizes + social presets | 1–2 sessions | 2–3 weeks |
| **5d** | Animation timeline v2: highlight/zoom/pan keyframes, per-line reveal, presets. Content expansion: more themes + VS Code theme import, more templates | 1–2 sessions | 2–3 weeks |
| **6a** | Plugin SDK (`packages/plugin-sdk`): typed registries for exporters/themes/templates/backgrounds, local plugin loading, docs + example plugin | 1–2 sessions | 2–3 weeks |
| **6b** | *(ad hoc, product-owner request — inserted out of roadmap order)* Canvas v2: transform box (resize + rotate handles) on elements, new shape element (rectangle/ellipse/line) alongside the existing arrow, sticker pack, procedurally-generated GIF pack, PPTX deck export alongside the existing GIF export | ✅ Done | — |
| **6c** | AI features (bring-your-own Anthropic API key, called directly from the browser — unlimited vs Snappify's 500/mo): generate/explain/improve code, captions, social posts, screenshot OCR → snippet | ✅ Done | — |
| **6d** | *(ad hoc, product-owner request — inserted out of roadmap order)* Arrow parity: curved/straight toggle, dash style (solid/dashed/dotted), configurable start/end markers | ✅ Done | — |
| **6e** | *(ad hoc, product-owner request — inserted out of roadmap order)* Color & background polish: ~24 curated pastel/gradient background presets, and a from-scratch `ColorSwatchPicker` (pastel + Gen Z palette, custom saturation/hue/RGB panel) replacing every native `<input type="color">` bar in the app | ✅ Done | — |
| **6f** | Local hardening: Playwright E2E, visual regression, performance (workers, virtualization), PWA/offline | ✅ Done | — |
| **6f+** | *(ad hoc, product-owner bug report — inserted out of roadmap order)* Fix: background changes leaked across all slides. Backgrounds are now per-slide (schema v2→v3 migration), with an opt-in "apply to all slides" action | ✅ Done | — |
| **6f++** | *(ad hoc, product-owner request — inserted out of roadmap order)* Line/arrow tool: draw-to-create (click-drag from point A to B, Snappify-style) instead of instant-place, with the existing curve/dash/marker inspector carrying over unchanged | ✅ Done | — |
| **6f+++** | *(ad hoc, product-owner request — inserted out of roadmap order)* Line/arrow tool: independent per-endpoint curve handles (two draggable bend handles + two draggable endpoints, matching Snappify's on-canvas curve editing) replacing the generic transform box for arrows | ✅ Done | — |
| **6g** | Integrations: CLI + GitHub Action (generate images/GIFs in CI), VS Code extension; differentiators from [competitive-parity.md](competitive-parity.md) (diff cards, Mermaid element) as capacity allows | 1–2 sessions | 3 weeks |

→ **Local product complete after 6g** (~9–12 sessions).

**Action needed before 6f is fully signed off:** run `pnpm exec playwright install --with-deps chromium && pnpm test:e2e` in `apps/web` once — the E2E/visual-regression suite was written and typechecked but couldn't be executed in the delivery sandbox (no root access for Playwright's browser dependencies). See [sprint-06f-review.md](sprints/sprint-06f-review.md).

Also see [sprint-06f-bugfix-review.md](sprints/sprint-06f-bugfix-review.md) for the per-slide background fix, [sprint-06f-line-tool-review.md](sprints/sprint-06f-line-tool-review.md) for the draw-to-create line/arrow tool, and [sprint-06f-curve-handles-review.md](sprints/sprint-06f-curve-handles-review.md) for the independent per-endpoint curve handles.

### Cloud & deployment (later)

| Sprint | Scope | Session estimate | Solo-dev equivalent |
| ------ | ----- | ---------------- | ------------------- |
| **7a** | Better Auth (email, Google, GitHub, magic links) + cloud projects (Postgres/Prisma, sync, versions) + S3 assets. Requires Docker + OAuth keys | 2 sessions | 3–4 weeks |
| **7b** | Collaboration: share links with permissions, viewer page, comments, orgs & teams | 1–2 sessions | 3 weeks |
| **7c** | Server render worker (ffmpeg): MP4/WebM, batch export; public REST API `/api/v1` | 1–2 sessions | 2–3 weeks |
| **7d** | Ship: k8s manifests, docs site, v1.0 release | 1 session | 1–2 weeks |

**Total remaining: ~12–17 sessions** (traditional equivalent ≈ 5–7 months solo). The local product needs no external services at any point.

Each sprint ships: schema/API updates, production code, tests, docs — and closes only after a live demo accepted by the product owner.
