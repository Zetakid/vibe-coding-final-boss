# Ad hoc — Fix: background changes leaked across all slides (review)

**Trigger:** product-owner bug report — "when I create a new slide and change the background, it also changes the background of all the slides." **Status: ✅ Done**, verified live.

## Root cause

`background` lived on `CanvasSpec` (`doc.canvas.background`) — one value shared by the whole document — while `Slide` had no background field of its own. Every slide's canvas and every slide-strip thumbnail read from that same shared value, and `setBackground()` always wrote to it. So changing the background on any slide visually changed every slide, because there was only ever one background to change.

## Fix

Moved `background` from `CanvasSpec` onto `Slide`, so each slide now holds its own independently-editable background — matching how Snappify/PowerPoint behave. This is a document schema change (v2 → v3), so it's implemented as a proper migration rather than a silent shape change, since real projects already exist in users' `localStorage`.

### Data model (`entities/scene`)

- `Slide` gains `background: Background`; `CanvasSpec` no longer has one (it now only holds `width`, `height`, `watermark` — watermark stays document-wide since it's a branding toggle, not a per-slide concern).
- `SceneDoc.schemaVersion` is now `3`.
- New `migrateV2ToV3`: copies the old shared `canvas.background` onto every existing slide, so migrated documents look pixel-identical to how they rendered before. Wired into `coerceToScene` alongside the existing v1 migration.
- **Both** zustand persist `version` options (`editor-store.ts` and `workspace-store.ts`) were bumped from `2` to `3` — the app's own `schemaVersion` field isn't what triggers zustand's `migrate` function; the persist middleware's own `version` option is, and it's easy to miss bumping it when only the document shape changes.

### Behavior (`editor-store.ts`)

- `addSlide()` now copies the currently active slide's background onto the new slide, so a fresh slide continues the existing look instead of jumping to a hardcoded default.
- `setBackground()` now writes to the active slide only.
- New `applyBackgroundToAllSlides()` — an explicit, opt-in action for anyone who genuinely wants one background across the whole deck, since that's a legitimate use case, just not one that should happen automatically as a side effect of editing a single slide.
- `applyTemplate()` now applies the template's background to the active slide instead of the whole document.

### UI (`inspector.tsx`, `canvas.tsx`, `slide-strip.tsx`)

- The background field in the inspector is now labeled "Background — this slide" (matching the existing "this slide" convention already used for speaker notes), with an "Apply to all slides" text button next to it, shown only when the deck has more than one slide.
- `SlideCanvas` and each slide-strip thumbnail now render `slide.background` instead of `doc.canvas.background`.
- The dashboard project preview thumbnail (`app/projects/page.tsx`) now reads the first slide's background.

## Verification

- 104 unit tests pass (`pnpm --filter web test`), including 3 new tests covering: backgrounds are independent per slide, a new slide starts as a copy of the active slide's background, and `applyBackgroundToAllSlides` copies to every slide. Also added a dedicated `migrateV2ToV3` test and updated existing schema-version assertions from `2` to `3`.
- `tsc --noEmit` and `next build` both clean.
- Live-verified in the browser on a scratch project (created and then trashed afterward, so your real projects weren't touched): changing one slide's background no longer affects the other slide; a new slide inherits the active slide's background; "Apply to all slides" correctly propagates one background to every slide.
- Confirmed your three existing real projects (all pre-fix, schema v2) still load and render with no visual change after the migration.

## Scope decisions

- Watermark stays document-wide, not per-slide — it's a branding toggle, not part of a slide's look.
- New slides copy the active slide's background rather than resetting to a fixed default, to preserve visual continuity when building a deck.
