# Sprint 2 — Editor & first export (review)

**Sprint goal:** Paste code → style a beautiful card → export a PNG. **Status: ✅ Done.**

## Delivered

- `/editor`: Monaco panel · live preview canvas · inspector (three-pane workspace)
- Shiki highlighting (6 themes, 22 languages), window/terminal/editor/none chrome, line numbers, ligatures, watermark
- Backgrounds v1: 9 presets, gradient angle, padding/radius/shadow/font-size controls
- PNG export 1x/2x/3x + transparent + clipboard copy (preview DOM = export target)
- Undo/redo with burst-grouped history (⌘Z / ⇧⌘Z)
- **Mid-sprint feedback:** product owner rejected the violet "AI-default" palette → shipped the **"Darkroom" identity**: warm graphite, single amber accent, Instrument Sans + JetBrains Mono, original prism logo + favicon. Third-party brand icons via thesvg.org (`BrandIcon`).

## Scope notes

- `packages/renderer` (isomorphic scene-graph renderer) deferred: client export uses html-to-image on the live DOM, which guarantees preview/export parity today. The dedicated renderer package returns when server-side/batch export lands (Phase 5–6).

## Verification

10/10 unit tests · typecheck clean · production build ✅ · live demo in browser ✅

## Retro

- **Worked:** token-driven design meant the full rebrand touched ~5 files; live demo caught the missing-install issue instantly.
- **Change:** design review checkpoint moves *earlier* in each sprint — visual direction gets a screenshot review before feature work continues.
