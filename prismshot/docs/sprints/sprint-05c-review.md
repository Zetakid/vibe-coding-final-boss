# Sprint 5c — Canvas UX parity (review)

**Sprint goal:** snapping guidelines, multi-selection, export-selected-element, custom canvas sizes + social presets — plus the theme-bootstrap bug queued from 5b. **Status: ✅ Done.**

## Delivered

- **Multi-selection** — shift/cmd-click toggles an element in or out of the selection; dragging a rubber-band marquee over empty canvas selects everything it touches; dragging any already-selected element moves the whole group together (rigid, same delta); Delete/Backspace removes the entire selection. The inspector shows a "N selected" panel with batch delete.
- **Snapping guidelines** — dragging a single element now aligns its edges/centers to sibling elements and the canvas bounds (Figma-style smart guides), drawing a live amber guide line on the matched axis. Deliberately scoped to single-element drags — group drags stay a plain rigid move, no snapping — to keep multi-element moves predictable. Core alignment math lives in `shared/lib/snapping.ts`, pure and unit-tested independent of the DOM.
- **Z-order controls** — new inspector "Layer order" section: Forward/Backward (swap with the next element, single selection) and To front/To back (single element or the whole multi-selection). Backed by new `bringToFront` / `sendToBack` / `bringForward` / `sendBackward` editor-store actions.
- **Export selected element** — the Export menu gained an "Export selection" section (PNG 2x transparent, SVG), enabled only when exactly one element is selected. While wiring this up we also fixed a latent bug: the selection ring overlay had no `data-no-export`, so a selected element's highlight ring could leak into full-canvas exports — now excluded, matching the existing convention used for the code editor's edit overlay.
- **Canvas size presets** — dropdown in the canvas inspector: X post (1200×675), LinkedIn post (1200×627), Instagram post (1080×1080), YouTube thumbnail (1280×720), alongside the existing free-form width/height inputs. Dimensions checked against each platform's current help docs (2026-07-06).
- **Fix: theme bootstrap** — moved from the editor page's `useAppTheme` hook into an inline script in the root layout, so the saved theme applies before paint on every route. `/projects` no longer reverts to dark after a full reload; `useAppTheme` now just mirrors the already-applied class instead of deciding it.

## Bugs found & fixed during the work

1. Selection ring leaking into exports (see above) — caught while building the export-selection feature, fixed with the same `data-no-export` convention already used elsewhere.
2. Confirmed the /projects theme-revert bug reported at the end of 5b and fixed it at the source (see above) rather than patching around it.

## Verification

- **Tests:** 46/46 in `web` (up from 36 in 5b — 10 new: 6 for `computeSnap`, 4 for group-move/z-order store actions), 11/11 unchanged in `@prismshot/ui`. 57/57 total.
- **Typecheck:** clean (`tsc --noEmit`, both packages).
- **Build:** `next build` succeeds — compiles, type-checks, and prerenders all 4 routes with no runtime errors.
- **Dev server smoke test:** `/`, `/editor`, `/projects` all return 200; confirmed the new theme-init script is present in the served HTML.
- **Live browser demo:** attempted a full interactive walkthrough (Playwright/headless Chromium) from this environment, but it's blocked here — no root access to install Chromium's system libraries in this sandbox. That's an environment limitation, not a product gap. Everything above (tests, typecheck, build, smoke test) passed; a manual click-through is the one open item before formal acceptance:
  1. `pnpm dev` → `/editor`.
  2. Add two elements, shift-click one then the other → inspector shows "2 elements selected"; drag either → both move together.
  3. Drag-select an empty rectangle over both elements (marquee) → same multi-select panel.
  4. Drag a single element near the canvas center or another element's edge → amber guide line appears and the drop snaps to it.
  5. Select one element → Inspector → Layer order → Forward/Backward/To front/To back.
  6. Select one element → Export → "Export selection" → PNG/SVG downloads just that element.
  7. Inspector (nothing selected) → Canvas size dropdown → pick "YouTube thumbnail" → canvas resizes to 1280×720.
  8. Toggle dark/light in the editor header, reload on `/projects` → theme persists.

## Known follow-ups

- Snapping is intentionally single-element-only; group-drag alignment guides would be a reasonable 5d-or-later refinement if it's wanted.
- No resize handles yet (element sizes are still driven by content + inspector sliders) — smart guides therefore snap against measured, not user-resized, boxes.
