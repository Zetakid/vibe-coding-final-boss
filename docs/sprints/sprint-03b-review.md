# Sprint 3b — Templates & background engine (review)

**Sprint goal:** One-click looks and a real background system. **Status: ✅ Done.**

## Delivered

- **Template gallery** — 6 curated style templates (social, docs, terminal, minimal) with generated mini-previews; applying keeps the user's code/title/language. Header entry point.
- **Background engine v2** — 4 layered mesh gradients, film-grain noise overlay (inline SVG, export-safe), image backgrounds (upload ≤4 MB as data URL), custom gradient/solid color pickers. `backgroundStyle()` is the single pure resolver shared by preview, template thumbnails, and export.
- **SVG export** in the export menu.
- Mid-sprint fixes from product owner feedback: subtle dot-grid canvas stage (checkerboard now only marks transparency), eager-loading language icons, `default` icon variant from thesvg.org.

## Verification

19/19 tests · typecheck clean · live demo: applied "Solar grain" mesh+noise template in browser ✅

## Retro

- **Worked:** pure `backgroundStyle()` resolver made mesh/image/noise land without touching export code.
- **Next:** Sprint 4 — animation engine, timeline, video export, presentation mode.
