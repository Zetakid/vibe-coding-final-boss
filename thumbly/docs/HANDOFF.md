# Thumbly: handoff

Written 2026-12-19 so a new session (or a new Claude account) can pick this up cold. Read this first, then `docs/HLD.md` and `docs/DESIGN.md`.

## What it is
**Thumbly** is a browser-based cover maker for Instagram Reels, and also a quick picture cropper. Everything runs on the user's device: no server, no accounts, no AI service. Photos never leave the browser.

- Live: https://zetakid.github.io/vibe-coding-final-boss/thumbly/
- Source of truth: `Zetakid/vibe-coding-final-boss`, folder `thumbly/` (a multi-project repo, see Deployment).
- Stack: Next.js 16 (App Router) + TypeScript + Tailwind v4 (barely used), `react-konva` for the canvas, `zustand` + `immer` for state and undo, `@huggingface/transformers` for the in-browser cutout model, Phosphor icons.

## Decisions already made (do not relitigate without asking)
- **Visual direction: "Pop"** (neo-brutalist, playful, hard shadows, thick borders, mobile friendly). Mocks of the four options are in `docs/mocks/`; `ui-c-pop.html` won.
- **No Claude/Anthropic/MCP anywhere in the product or docs, and no LLM features.** The prompt bar ("Tell me what to change") is a small rule-based parser in `src/editor/prompt.ts`. A pluggable AI provider is only an optional far-future idea.
- **Keep it simple.** Prefer small, direct solutions.
- **Background removal licensing:** Transformers.js + MODNet (both Apache-2.0). `@imgly/background-removal` is AGPL and RMBG-1.4 is non-commercial: do not swap them in.
- **Fonts:** only free, open-licensed Google Fonts. Instagram's own fonts (including the Edits app fonts) are proprietary; the "Trendy" group holds free look-alikes.
- **Reels safe-zone numbers are approximate** (`src/editor/reels.ts`) and still need checking against the live Instagram UI.

## Run it
```bash
cd thumbly
npm install        # react-konva is pinned to 19.2.7 on purpose (19.3 wants React 19.3, the scaffold has 19.2)
npm run dev        # http://localhost:3000   (editor at /editor)
npm run lint && npx tsc --noEmit && npm run build
```
`AGENTS.md`/`CLAUDE.md` came from `create-next-app` and say this Next version has breaking changes: read `node_modules/next/dist/docs/` before using unfamiliar Next APIs. The Konva editor must stay client-only: `EditorLoader.tsx` loads it with `dynamic(..., { ssr: false })` inside a client component.

## Code map (`src/editor/`)
| Area | Files |
|---|---|
| Data and state | `types.ts` (Project, Layer, Op), `ops.ts` (applies an Op), `store.ts` (zustand + immer patches, undo/redo with coalescing, autosave to localStorage) |
| Reels rules | `reels.ts` (canvas 1080x1920, safe zones, 3:4 crop), `checks.ts` (safe-zone and contrast warnings) |
| Content | `presets.ts` (49 fonts, text presets, backgrounds), `templates.ts`, `layers.ts` (layer factories), `frames.ts` (photo shapes) |
| Photos | `assets.ts` (IndexedDB blobs, `asset:<id>` refs, cleanup), `useSrc.ts`, `image.ts`, `cutout.ts` (model), `compose.ts`, `outline.ts` |
| Canvas | `CanvasStage.tsx` (Konva stage, nodes, transformer), `stage.ts` (cover export, single-layer render) |
| UI | `Editor.tsx` (layout + mobile bottom sheet), `Chrome.tsx` (top bar, toolbar, prompt bar, toast), `Panels.tsx`, `controls.tsx`, `FontPicker.tsx`, `Modals.tsx` (export, preview, templates, stickers), `Refine.tsx` (manual cutout editor) |
| Logic | `actions.ts` (add photo, cutout, backgrounds, asset prep), `prompt.ts` (command parser) |

## Invariants worth knowing
- **Every change is an `Op` dispatched through `store.dispatch()`**, which yields one undo step. Panels, prompt bar and shortcuts all go through it. Use a `key` to coalesce rapid edits (sliders, typing, nudging).
- **Photos are never inline.** Layers and image backgrounds store `asset:<id>`; blobs live in IndexedDB. Assets created this session are never garbage-collected (so undo works); unused ones are removed on the next load. `assetIds()` must list every field that references an asset (`src`, `orig.src`, `mask`, background `src`).
- **Cutouts keep their ingredients:** `orig` (untouched original), `mask` (alpha PNG at original size) and `crop` (which part of the original the trimmed image shows). `commitCutout()` in `actions.ts` is the single place that writes a cutout back and keeps position and scale.
- **Text hugs its words:** the Konva text is drawn only as wide as its content (wrapping at the layer width), and `x` is offset for alignment. The layer's `width` is the layout box.
- **Frames and outlines share one custom Konva `Shape`** in `ImageNode`; a framed photo is first cropped to its shape, then the outline follows that shape.
- **Export renders at logical 1080x1920** regardless of zoom (`stage.ts`). Single-layer export hides everything else and trims to the layer's bounds plus its outline.
- **Transformer handle sizes are in screen pixels** (not divided by zoom).

## Features built
Landing page and editor. Text, shape, photo and sticker layers (vector stickers). Drag, resize, rotate, undo/redo, shortcuts. Layers panel with drag-to-reorder grips and a Background row. 49 fonts in 7 groups with a swipeable picker. Compact Font/Color/Styles text tabs. Background gradients, colours or an image (upload, paste, drop, "use as background"; fill/fit, blur, darken). Safe-zone and 3:4 grid-crop overlays, black-and-white toggle, a Check tab with one-click fixes. Prompt bar parser (size, colour, move, styles, outline, frames, blur/darken, delete and more, capped at each control's real maximum). Automatic person cutout plus a **manual Refine cutout editor** (brush and lasso, keep or remove, undo, find person). Photo frames: rounded, square, circle, heart, star, hexagon. Sticker outline. Preview (cover, profile grid, phone size). Export: whole cover (PNG/JPG, 9:16 and 3:4) or **just the selected layer** (PNG/WebP/JPG, original/2048/1080/512 px). Photos stored in IndexedDB with migration from the old inline format. Responsive: phone/tablet layout with a bottom sheet and touch-sized targets.

## Known gaps and good next steps
1. **"My covers" screen:** a gallery of saved projects with thumbnails (storage is ready: IndexedDB). Today there is one autosaved project in localStorage.
2. Snapping guides and zoom/pan on the canvas.
3. Verify the Instagram safe zones; get the Arabic template copy reviewed by a native speaker.
4. Brand kit (saved colours, fonts, logo); multi-ratio relayout export (4:5, 1:1).
5. Move a photo inside its frame (frames always centre-crop).
6. Self-host fonts and the ONNX/wasm files for fully offline use (today they load from Google Fonts, jsDelivr and Hugging Face).
7. Landscape phones are not tuned.
8. Cutout works well on people only; use the manual tool for anything else.

## Gotchas learned the hard way
- A React effect cleanup that calls `cancelAnimationFrame` must also reset the stored id, or a `queue()` guard will think a frame is still pending forever (this blanked the Refine canvas in dev).
- Konva `Text` auto-width: use a `wrap: "none"` measurer node to get the natural width.
- Konva `Transformer` anchor sizes are already screen pixels.
- `setPointerCapture` can throw for synthetic events; wrap it.
- Canvas text needs fonts loaded first; the stage loads only the faces the cover uses and remounts the Konva layer when they are ready.
- A single bad family name in the Google Fonts `css2` URL breaks the whole stylesheet: validate with `curl` before adding fonts.

## Testing notes
- Click-by-coordinate is unreliable in the scaled preview viewport; drive the UI through the DOM (`document.querySelector`) and dispatch `PointerEvent`s on the canvas for brush/lasso tests.
- Real photos for cutout tests: `https://i.pravatar.cc/900?img=12` (portrait) and `https://picsum.photos/1600/900`. Put them in a temporary `public/__test/` folder and delete afterwards.
- The first cutout downloads a ~26 MB model from Hugging Face (cached by the browser afterwards).

## Deployment (important)
The repo `Zetakid/vibe-coding-final-boss` collects several vibe-coded projects (`prismshot/`, `thumbly/`). **GitHub Pages serves only one site per repo and each deploy replaces the whole site**, so a second independent deploy workflow would wipe out the other project. All projects are therefore built by the single workflow `.github/workflows/deploy-prismshot-pages.yml`, each staged into its own folder of one artifact:

- `https://zetakid.github.io/vibe-coding-final-boss/prismshot/`
- `https://zetakid.github.io/vibe-coding-final-boss/thumbly/`

Thumbly builds as a static export only when `NEXT_PUBLIC_BASE_PATH` is set (the workflow sets it to `/vibe-coding-final-boss/thumbly`); locally it is unset and everything is unchanged. A new project must be added to that same workflow (build it, copy its output into `_site/<name>/`).

## Working conventions with this user
- The user normally **commits and pushes themselves**; only commit or push when asked (they asked once, for the first publish).
- **Never add Claude/Anthropic as a co-author or contributor** in commits, files or docs.
- They like short, plain-language summaries; verify changes in the live preview before reporting; run `tsc`, `eslint` and `npm run build` before saying something is done.
- Ask before replacing any approved concept (the Pop look, the simple prompt bar, no-AI product).

## Resuming with a new account
1. `git clone https://github.com/Zetakid/vibe-coding-final-boss.git && cd vibe-coding-final-boss/thumbly && npm install && npm run dev`
2. Read this file, `docs/HLD.md`, `docs/DESIGN.md`; open `docs/mocks/ui-c-pop.html` to see the target look.
3. Pick the next step from "Known gaps" (the "My covers" screen is the natural one).
