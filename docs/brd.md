# Business Requirements Document (BRD)

**Product:** Prismshot — open-source developer graphics platform
**Version:** 1.0 · **Date:** 2026-07-06 · **Owner:** Faizan Alam (Product Owner) · **Status:** Approved through Sprint 4

---

## 1. Executive summary

Developers constantly share code — on X/LinkedIn, in documentation, blog posts, tutorials, conference talks, and READMEs. Existing tools for making that code look professional are either too basic (plain screenshots), too limited (one-shot image generators), or proprietary SaaS with subscription pricing and no self-hosting (e.g., Snappify). Prismshot is an MIT-licensed, self-hostable platform that turns code into polished static graphics, animated typing walkthroughs, and presentations — with a plugin architecture so the community can extend every subsystem.

## 2. Business objectives

| # | Objective | Measure |
| - | --------- | ------- |
| O1 | Become the leading open-source alternative in the code-graphics category | GitHub stars, forks, contributor count |
| O2 | Zero-friction adoption | Working export within 60 seconds of first visit, no account required |
| O3 | Self-hosting as a first-class path | Single `docker compose up` deployment |
| O4 | Extensibility as a moat | Plugin SDK covering exporters, themes, templates, backgrounds, AI providers |
| O5 | Commercial readiness without lock-in | Billing-ready org/team model in schema; MIT core forever |

## 3. Stakeholders

Product owner (prioritization, sprint acceptance) · engineering (delivery) · open-source contributors (post-launch) · end users: developers, developer advocates, technical writers, educators, dev-tool marketing teams.

## 4. Scope

### 4.1 Delivered (Sprints 1–4)

| Module | Capability | Status |
| ------ | ---------- | ------ |
| Editor | On-card direct editing; Monaco advanced panel; 22 languages; extension→language autodetect; language icons (thesvg.org); click-to-rename | ✅ |
| Styling | 6 syntax themes; window/terminal/editor/none chrome; padding/radius/shadow/font-size; line numbers; ligatures; watermark | ✅ |
| Backgrounds | Gradient/solid/mesh/image/transparent; 4 mesh presets; film grain; custom color pickers; image upload ≤4 MB | ✅ |
| Templates | 6 curated style templates with previews; style-only application | ✅ |
| Export | PNG 1x/2x/3x; transparent PNG; clipboard copy; SVG; animated GIF | ✅ |
| Animation | Typing animation; play/pause/scrub/speed (0.5–4×)/loop; deterministic GIF rendering | ✅ |
| Presentation | Fullscreen present mode; Space replay; Esc exit | ✅ |
| Workspace | Autosave (localStorage); undo/redo with burst grouping; light/dark app theme | ✅ |
| Platform | Monorepo; design system (`@prismshot/ui`); CI; Docker dev stack; MIT license | ✅ |

### 4.2 Planned (Sprints 5–7)

Accounts & cloud persistence (Better Auth: email, Google, GitHub, magic links; Postgres projects/folders/versions; S3 assets; dashboard) → collaboration (sharing links, comments, orgs/teams) → plugin SDK → AI features (generate/explain code, OCR screenshot→snippet, caption generation) → MP4/WebM server-side video export → multi-slide presentations → performance/PWA → full E2E + visual-regression test matrix → Kubernetes manifests.

### 4.3 Out of scope

Real-time multiplayer CRDT editing (evaluated post-v1), native mobile apps, non-code design tooling (not a Figma competitor).

## 5. Functional requirements (abridged)

| ID | Requirement | Priority | Status |
| -- | ----------- | -------- | ------ |
| FR-01 | User can paste/type code and see it syntax-highlighted live on the card | P0 | ✅ |
| FR-02 | Renaming the file with a known extension switches language automatically | P0 | ✅ |
| FR-03 | User can export PNG at 1×/2×/3×, with optional transparency, and copy to clipboard | P0 | ✅ |
| FR-04 | User can apply a style template without losing code/title/language | P0 | ✅ |
| FR-05 | User can play a typing animation and export it as GIF with speed control | P0 | ✅ |
| FR-06 | Work persists across page reloads without an account | P0 | ✅ |
| FR-07 | User can present fullscreen with keyboard control | P1 | ✅ |
| FR-08 | User can sign in and store projects in the cloud | P0 | Sprint 5 |
| FR-09 | User can share a project via public/private link with permissions | P1 | Sprint 6 |
| FR-10 | Third parties can register exporters/themes/templates via plugin SDK | P1 | Sprint 6 |

## 6. Non-functional requirements

| Category | Requirement |
| -------- | ----------- |
| Performance | First contentful paint < 2 s on broadband; export round-trip < 3 s for 2× PNG; GIF render shows progress |
| Accessibility | WCAG 2.1 AA: keyboard path for every action, visible focus, ARIA labels, reduced-motion respected |
| Compatibility | Evergreen Chrome/Edge/Firefox/Safari, desktop-first, responsive down to 1024 px (editor) |
| Security | No third-party analytics in OSS build; images processed client-side; future API rate-limited via Redis |
| Licensing | MIT; third-party brand icons via thesvg.org under their trademark policy; original branding only |
| Quality | CI gate: format, typecheck, unit tests, production build. Every sprint demoed live before close |

## 7. Success metrics (v1 launch)

Time-to-first-export < 60 s (P0) · export success rate > 99% · Lighthouse a11y ≥ 95 · 100% of merged PRs pass CI · sprint demo acceptance by product owner each sprint.

## 8. Risks & mitigations

| Risk | Impact | Mitigation |
| ---- | ------ | ---------- |
| Client-only video limits (MP4 needs server) | Medium | GIF ships client-side now; ffmpeg render service in Phase 5–6 |
| localStorage quota with image backgrounds | Low | 4 MB upload cap; S3 storage in Sprint 5 |
| thesvg.org availability for icons | Low | Icons hide gracefully; can vendor icon subset later |
| Scope creep vs. competitor parity | High | Agile: product-owner-approved sprint backlogs, demo-gated closure |

## 9. Assumptions

Single-user local usage until Sprint 5; product owner acts as sole customer proxy; modern browser baseline; self-hosters run Docker.
