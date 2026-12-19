# Thumbly

A cheerful cover maker for Instagram Reels, and a quick picture cropper. Everything runs in your browser: no server, no account, and your photos never leave your device.

**Live:** https://zetakid.github.io/vibe-coding-final-boss/thumbly/

## What it does
- Build a 9:16 cover from text, photos, shapes and stickers, with 49 fonts (including Arabic) and photo frames (circle, heart, star, rounded and more).
- Shows where Instagram covers your design: safe-zone and profile-grid (3:4) overlays, a phone-size preview and one-click fixes.
- Removes photo backgrounds on your device, then lets you refine the cutout by hand with a brush or lasso. Adds sticker outlines.
- Type a short command like "make this bigger and orange" in the prompt bar (a simple on-device parser, no AI service).
- Exports the whole cover (PNG/JPG, 9:16 or the 3:4 profile crop) **or just one layer**, for example a photo cropped to a circle, as a transparent PNG/WebP.
- Works on phones and tablets (bottom-sheet editor, touch-sized controls). Autosaves in your browser.

## Run it
```bash
npm install
npm run dev      # http://localhost:3000  (editor at /editor)
```
Checks: `npx tsc --noEmit && npm run lint && npm run build`.

## Deploy
Built as a static site by the repository's GitHub Pages workflow with `NEXT_PUBLIC_BASE_PATH=/vibe-coding-final-boss/thumbly`. Without that variable the app builds and runs normally.

## More
- [`docs/HANDOFF.md`](docs/HANDOFF.md): current state, decisions, code map and next steps (start here to continue the work).
- [`docs/HLD.md`](docs/HLD.md): architecture. [`docs/DESIGN.md`](docs/DESIGN.md): design system. [`docs/mocks/`](docs/mocks): UI mockups.
