# Sprint 3a — Canvas-first UX (review)

**Sprint goal:** Close the UX gaps the product owner identified from competitor comparison. **Status: ✅ Done.**

## Delivered

- **On-card editing** — click anywhere on the card and type; a transparent textarea overlays the Shiki render with identical font metrics (caret sits on the glyphs). Tab inserts spaces. Monaco demoted to an optional "Advanced editor" side panel, collapsed by default.
- **Inline rename** — click the filename in the card chrome and type; renaming `x.ts` → `x.py` auto-switches the language via extension map (30+ extensions), and a language icon (from thesvg.org, graceful fallback) appears in the header.
- **Light/dark app theme toggle** with persistence.
- **Autosave** — document persists to localStorage on every change; "Saved" indicator in the header. Survives reloads.

## Verification

13/13 tests · typecheck clean · live demo: renamed to quicksort.py on-card, language auto-switched, typed Python directly on the card ✅

## Retro

- **Worked:** competitor screenshots in sprint review = sharpest possible backlog input.
- **Change:** UX-parity stories now get written from user walkthroughs, not feature lists.
