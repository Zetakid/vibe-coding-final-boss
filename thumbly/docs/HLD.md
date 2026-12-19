# Thumbly: High-Level Design (HLD)

> Working name: **Thumbly**. An easy, feature-rich thumbnail (cover) creator for Instagram Reels.
> Inspiration: [mtioon.com](https://mtioon.com/): prompt-driven editing, named presets, "this = selected layer", one-undo-step-per-change, local export, warm editorial UI.
> Status: Draft v0.1 · Date: 2026-09-29

---

## 1. Purpose and Vision

Creators lose taps because their Reels covers are cropped wrong, unreadable at phone size, or off-brand. Thumbly makes a **scroll-stopping, correctly-cropped Reels cover in under 60 seconds**, and lets users edit by *saying* what they want.

**One-line pitch:** *Say it. See it. Ship the cover.*

### 1.1 Goals
| # | Goal |
|---|------|
| G1 | Produce a Reels cover that is correct on the feed, the profile grid and the Reels tab (safe zones + multi-crop preview). |
| G2 | Zero-learning-curve editing: templates, one-click effects, and a prompt bar. |
| G3 | Privacy-first: image processing and export run **in the browser**. Nothing is uploaded in the MVP. |
| G4 | Brand consistency: brand kit, batch/series generation. |
| G5 | Keep it simple: a small, well-structured codebase that is easy to extend later. |

### 1.2 Non-Goals (v1)
- Not a full video editor (no timeline, no multi-track audio).
- No direct posting to Instagram (needs Meta Graph API review; maybe v3).
- No native mobile app (responsive web/PWA only).
- No real-time multi-user co-editing (v3+).

### 1.3 Personas
| Persona | Need |
|---|---|
| **Solo creator** | Fast, good-looking covers, no design skills. |
| **Social media manager / agency** | Brand lock, batch generation, client libraries. |
| **Small business** | Templates for products, offers, real estate, recipes. |
| **Arabic-content creator** | Proper RTL/Arabic typography (rarely handled well elsewhere). |

---

## 2. Scope and Phasing

### 2.1 Feature catalogue → phase map

| Area | Feature | MVP | V1 | V2 | V3 |
|---|---|:-:|:-:|:-:|:-:|
| **Canvas & Reels smarts** | 1080×1920 canvas, phone-frame stage | ✅ | | | |
| | Safe-zone overlay (top bar, bottom caption, right rail) | ✅ | | | |
| | Profile-grid crop preview (3:4, 4:5, 1:1) | ✅ | | | |
| | Fake IG feed/grid mock-up preview | | ✅ | | |
| | Multi-ratio export with smart re-layout | | ✅ | | |
| | Frame picker from an uploaded video | | ✅ | | |
| **Editing core** | Layers panel (image, text, shape, sticker), reorder, lock, hide | ✅ | | | |
| | Transform (move/scale/rotate), snapping, guides, alignment | ✅ | | | |
| | Undo/redo, one action = one step | ✅ | | | |
| | Keyboard shortcuts + command palette | | ✅ | | |
| **Images** | Upload / drag-drop / paste | ✅ | | | |
| | Background remover (in-browser WASM) | ✅ | | | |
| | Sticker outline (cutout stroke) | ✅ | | | |
| | Auto-enhance, filters, duotone/gradient map | | ✅ | | |
| | Face-aware layout (avoid faces) | | ✅ | | |
| | AI background generation / swap | | | ✅ | |
| **Text** | Text layer, fonts, colour, stroke, shadow | ✅ | | | |
| | Style presets (Impact slab, marker, neon, cut-paper, 3D, glitch) | ✅ | | | |
| | **Arabic + RTL support** | ✅ | | | |
| | Auto-fit text to safe zone | | ✅ | | |
| | Highlight-word (marker swipe / box / underline) | | ✅ | | |
| | Font-pairing suggestions | | | ✅ | |
| **Templates** | Starter template gallery (8–12) | ✅ | | | |
| | Category packs (podcast, tutorial, recipe, travel, fitness…) | | ✅ | | |
| | Save-as-template, remix/re-roll | | ✅ | | |
| | Trending styles library | | | ✅ | |
| **Say-it (prompt bar)** | Simple typed commands → editor operations (on-device) | | ✅ | | |
| | "This" = selected layer context | | ✅ | | |
| | Hook/headline suggestions (template-based) | | ✅ | | |
| | Optional smarter prompts via a pluggable AI provider | | | ✅ | |
| **Brand** | Brand kit (logo, colours, fonts, watermark) | | ✅ | | |
| | Brand lock (palette enforcement) | | | ✅ | |
| | Series/batch mode from CSV | | | ✅ | |
| | Team libraries | | | | ✅ |
| **Testing** | Scroll-test (real phone size) view | | ✅ | | |
| | Contrast/readability score | | ✅ | | |
| | Grayscale hierarchy check | | ✅ | | |
| | A/B variants side by side | | | ✅ | |
| | Readability tips (rule-based: contrast, size, safe zones) | | | ✅ | |
| **Export** | PNG/JPG, local, quality slider | ✅ | | | |
| | Animated cover (short MP4/GIF/WebP) with named motions | | | ✅ | |
| **Platform** | Autosave + project list (IndexedDB) | ✅ | | | |
| | Accounts, cloud sync, credits/billing | | | ✅ | |
| | Reel-to-thumbnail autopilot (6 covers from a video) | | | | ✅ |
| | Competitor gap finder, voice commands | | | | ✅ |

---

## 3. System Context

```
                    ┌─────────────────────────┐
                    │        User (browser)   │
                    └───────────┬─────────────┘
                                │
        ┌───────────────────────▼────────────────────────┐
        │               Thumbly Web App (Next.js)        │
        │  Editor UI · Canvas engine · Local processing  │
        └───────┬───────────────┬───────────────┬────────┘
                │               │               │
        ┌───────▼──────┐ ┌──────▼───────┐ ┌─────▼────────────┐
        │ Browser APIs │ │ Next.js API  │ │  Object storage   │
        │ IndexedDB,   │ │ routes       │ │ (assets, V2+)     │
        │ WASM, Canvas │ │ (AI proxy,   │ └───────────────────┘
        │ OffscreenCnv │ │  auth)       │
        └──────────────┘ └──────┬───────┘
                                │
              ┌─────────────────┼──────────────────┐
              │                 │                  │
       ┌──────▼──────┐   ┌──────▼──────┐    ┌──────▼──────┐
       │ AI provider │   │ Database    │    │ Payments    │
       │ (prompt bar,│   │ (Postgres,  │    │ (Stripe,V2) │
       │  hooks,     │   │  V2+)       │    └─────────────┘
       │ (optional)  │   └─────────────┘
       └─────────────┘
```

**Key principle:** MVP is a **fully client-side app**. A server only appears later for accounts, sync and an optional AI provider.

---

## 4. Architecture

### 4.1 Layers

| Layer | Responsibility | Tech |
|---|---|---|
| **Presentation** | Pages, panels, toolbars, modals | Next.js App Router, React, Tailwind, shadcn/ui-style primitives |
| **Editor Engine** | Scene graph, tools, selection, transforms, history | TypeScript, Zustand + Immer, Konva / `react-konva` |
| **Processing** | Background removal, filters, face detection, export | WASM (`@imgly/background-removal` / transformers.js), Web Workers, OffscreenCanvas |
| **Services** | Prompt parser, template registry, brand kit, persistence | TS modules, route handlers |
| **Persistence** | Local projects and assets | IndexedDB (`idb`), later Postgres + S3-compatible storage |

### 4.2 Editor engine (the heart)

- **Document model is data, the canvas is a projection.** State lives in a serializable JSON `Project`; Konva renders it. This makes undo/redo, autosave, templates, AI edits and MCP all operate on the same thing.
- **Operations, not mutations.** Every change is a typed `Operation` (e.g. `addLayer`, `updateLayer`, `reorder`, `applyPreset`). Each is applied through one `dispatch()`, producing a patch pair for **one undo step** (mtioon's rule).
- **Same operations for clicks and the prompt bar.** The prompt bar produces a list of `Operation`s. The UI applies them exactly like a click would.

```
 UI event / Prompt command
              │
              ▼
        dispatch(Operation[])
              │
      validate (zod schema)
              │
     apply via Immer → new Project + inverse patches
              │
   ┌──────────┴───────────┐
   ▼                      ▼
 History stack        Zustand store ──► react-konva renders
                          │
                          └──► debounced autosave (IndexedDB)
```

### 4.3 Rendering and export
- **Preview:** Konva stage scaled to fit the phone frame (logical size always 1080×1920).
- **Export:** `stage.toBlob({ pixelRatio })` on the logical size, so the export is exact regardless of screen zoom. Fonts must be loaded (`document.fonts.ready`) before export.
- **Multi-ratio export:** Re-layout engine takes the 9:16 master and produces 3:4/4:5/1:1 by (a) cropping to the focus region, (b) re-anchoring layers by their **anchor constraints** (top/center/bottom, left/center/right).
- **Animated cover (V2):** frame-by-frame render with WebCodecs → MP4; GIF/WebP fallback.

### 4.4 Processing pipeline (all in workers)
```
Upload → decode (createImageBitmap) → [optional] bg-remove (WASM, worker)
       → mask → outline pass (dilate mask, colour) → cache as separate asset
```
Assets are content-hashed. Derived assets (cutout, outline) are cached so edits stay fast.

### 4.4a Background removal and sticker outline (built)
- **Cutout:** Transformers.js (Apache-2.0) running the MODNet portrait-matting model (Apache-2.0), in the browser. The photo never leaves the device. The ~26 MB model downloads once and is cached by the browser.
- **Why not the alternatives:** `@imgly/background-removal` is AGPL-3.0 (source-sharing obligations for network use) and RMBG-1.4 is non-commercial. Both were rejected for licensing.
- **Limit:** MODNet is built for portraits, so people work well and objects or products do not.
- **After cutout:** the result is trimmed to the subject, and a sticker outline (a dilated silhouette in one colour) is added. Both are editable.
- **Image backgrounds:** the cover background can be an uploaded image, a pasted screenshot, or a photo layer converted with "Use as background", with fill/fit, blur and darken.

### 4.4c Manual cutout, photo frames and layer ordering (built)
- **Refine cutout:** a full editor opens over the canvas where you paint what to **keep** or **remove** with a brush or a lasso. A red overlay shows what will be removed, and a Result view shows it on a checkerboard. It has undo/redo (alpha-only snapshots, so memory stays small), plus *Find person* (the automatic model), *Keep all*, *Remove all* and *Reset*. This works on any photo, which removes the "people only" limit of the automatic cutout.
- **What is stored:** the layer keeps the untouched original, the mask (alpha PNG at original size) and the crop region, so the cutout can be refined again after a reload. The mask is edited at up to 1200 px and applied at full size.
- **Photo frames:** Original, Rounded, Square, Circle, Heart, Star and Hexagon. The photo is centre-cropped to the shape, and the sticker outline follows the shape. Choosing a fixed shape makes the box square at the same area and centre; Original restores the photo's proportions.
- **Layers panel:** the background is shown as the bottom row (always last), and layers reorder by dragging a grip handle, with arrow keys as the keyboard alternative.
- **Export a single layer:** Export can render just the selected layer (a photo cropped to a circle or heart, a text layer, a shape) with no background, trimmed to its bounds, and transparent where empty. Formats are PNG, WebP (both keep transparency) and JPG (white corners), at the photo's own resolution or 2048, 1080 or 512 px on the longest side. The photo panel has an "Export this photo only" shortcut. This makes Thumbly usable as a quick picture cropper as well as a cover maker.
- **Preview:** a clean view of the whole cover, the profile grid at the 3:4 crop, and phone size in colour and black and white.

### 4.4b Photo storage (built)
- **IndexedDB holds the photos.** Each photo, cutout and background image is stored as a Blob (webp, or PNG on Safari). The project stores only a reference such as `asset:<id>`, so the saved project stays tiny (hundreds of bytes) and never hits the localStorage size limit.
- **Loading:** references resolve to object URLs on demand. Stickers are small inline SVG data URLs and are not stored as assets.
- **Undo-safe cleanup:** photos created in the current session are never deleted. On the next load, photos the project no longer uses are removed, and missing ones are reported with a toast.
- **Migration:** projects saved by earlier versions with inline images are moved into IndexedDB automatically on open.
- **Fallback:** if IndexedDB is unavailable (some private modes), photos stay inline as data URLs so the editor still works.
- The app asks the browser for persistent storage so photos are less likely to be evicted.

### 4.5 Prompt bar ("Tell me what to change"): keep it simple
The prompt bar is a thin layer on top of the operation system. It turns a short typed command into `Operation[]`, then dispatches them.

```
User types "make this bigger"
   → resolve target (selected layer, else whole cover)
   → parse command (on-device)
   → Operation[]  → validate + clamp → dispatch() → one undo step + toast
```

- **V1: on-device parser, no external service.** A small rule-based parser understands a fixed vocabulary:
  - size: *bigger, smaller, huge*
  - colour: *orange, yellow, pink, violet, mint, white, black*, plus brand colours
  - position: *move up/down/left/right, center*
  - style: preset names (*neon, marker, sticker, slab*)
  - actions: *duplicate, delete, bring to front, add outline, remove background*
  - It shows suggestion chips for what it understands, and a friendly message when it doesn't.
  - Private, instant, free, and works offline.
- **Later (optional): a pluggable AI provider.** If we want free-form language, the parser gets one fallback: send the prompt plus a compact scene summary to a provider behind a single `interpret(prompt, scene) → Operation[]` interface. The provider is a config choice, and nothing else changes.
- **Safety net:** every result goes through the same validation and clamping as any click, and is one undo step.

---

## 5. Data Model

```ts
type Project = {
  id: string; name: string;
  canvas: { w: 1080; h: 1920; bg: Fill };
  layers: Layer[];              // z-order = array order
  brandKitId?: string;
  meta: { createdAt: number; updatedAt: number; templateId?: string; version: number };
};

type Layer = ImageLayer | TextLayer | ShapeLayer | StickerLayer | GroupLayer;

type BaseLayer = {
  id: string; name: string; visible: boolean; locked: boolean;
  x: number; y: number; w: number; h: number; rotation: number; opacity: number;
  anchor: { h: 'left'|'center'|'right'; v: 'top'|'center'|'bottom' }; // for multi-ratio re-layout
  effects: Effect[];            // shadow, glow, stroke, blur, duotone…
};

type ImageLayer = BaseLayer & {
  type: 'image'; assetId: string;
  cutout?: { assetId: string; outline?: { color: string; width: number } };
  filters?: Filter[]; crop?: Rect;
};

type TextLayer = BaseLayer & {
  type: 'text'; text: string; dir: 'ltr'|'rtl'|'auto';
  font: { family: string; weight: number; size: number; lineHeight: number; letterSpacing: number };
  fill: Fill; stroke?: Stroke; align: 'left'|'center'|'right';
  highlights?: { range: [number, number]; style: 'marker'|'box'|'underline'; color: string }[];
  presetId?: string;
};

type Asset = { id: string; hash: string; mime: string; w: number; h: number; blobRef: string; derivedFrom?: string };
type BrandKit = { id: string; name: string; colors: string[]; fonts: string[]; logoAssetId?: string; watermark?: { pos: string; opacity: number } };
type Template = { id: string; name: string; category: string; project: Omit<Project,'id'>; thumb: string; tags: string[] };
```

**Persistence (MVP):** IndexedDB stores `projects`, `assets` (blobs), `brandKits`, `settings`. Schema version field for migrations.
**Persistence (V2):** Postgres (`users`, `projects`, `assets`, `brand_kits`, `templates`, `credits_ledger`) + S3-compatible blob store; local-first with sync.

---

## 6. Reels-Specific Rules (config-driven)

Stored in one `reelsSpec.ts` so they can be updated when Instagram changes its UI.

| Item | Value (initial, verify before release) |
|---|---|
| Master canvas | 1080 × 1920 (9:16) |
| Profile grid crop | 3:4 centre crop (≈1080×1440), plus legacy 4:5 and 1:1 previews |
| Top unsafe band | ≈ 14% (~270 px) |
| Bottom unsafe band | ≈ 20% (~380 px), covering caption/audio/buttons |
| Right unsafe rail | ≈ 12% width, covering like/comment/share column |
| Side margin | ≈ 6% |

Overlays are togglable and drawn above the canvas but excluded from export. Numbers above are approximations from commonly used guidance and **must be re-validated against the current Instagram UI** before shipping. Keeping them in config makes that a one-file change.

---

## 7. UI / UX Design

### 7.1 Visual language (inspired by mtioon)
- Warm cream background, near-black text, **one orange accent**, generous whitespace.
- Huge, tight, heavy grotesk headlines; small quiet UI text.
- Floating pill navigation; soft radii; subtle shadows.
- Phone-frame stage as the hero of the editor.
- Micro-motion: springy panel transitions, layer pop-in.

### 7.2 Screen map
```
Landing ─► Editor (new / from template) ─► Export
   │
   ├─► Projects (grid, recents)
   ├─► Templates gallery
   ├─► Brand kit
   └─► Pricing / Account (V2)
```

### 7.3 Editor layout
```
┌────────────────────────────────────────────────────────────────┐
│ ‹ Projects   Project name           ↶ ↷  Preview▾  [Export]    │
├────────┬───────────────────────────────────────┬───────────────┤
│ Tools  │                                       │  Properties   │
│ ─────  │        ┌───────────────┐              │  (context     │
│ Select │        │   9:16 phone  │              │   aware)      │
│ Text   │        │   canvas with │              │  ───────────  │
│ Image  │        │   safe zones  │              │  Layers       │
│ Shape  │        └───────────────┘              │  ───────────  │
│ Sticker│   [Safe zones] [Grid crop] [Scroll]   │  Ask Thumbly… │
│ Templ. │                                       │  (prompt bar) │
└────────┴───────────────────────────────────────┴───────────────┘
```
- Mobile/tablet: panels collapse into bottom sheets; canvas remains primary.
- Accessibility: full keyboard control, focus rings, ARIA labels on layer list, WCAG-AA contrast on UI, `prefers-reduced-motion` respected.

---

## 8. Technology Stack

| Concern | Choice | Reason |
|---|---|---|
| Framework | **Next.js (App Router) + TypeScript** | Landing + editor + API routes in one repo |
| Styling | Tailwind CSS + CSS variables (tokens) | Fast, themeable |
| Canvas | **Konva + react-konva** | Mature scene graph, transformer, hit testing, export |
| State | **Zustand + Immer** (+ `zundo` or custom patch history) | Small, patch-based undo |
| Validation | zod | Shared schemas for operations and prompt results |
| Local storage | IndexedDB via `idb` | Blobs and projects |
| Background removal | `@imgly/background-removal` (WASM) | In-browser, private |
| Face detection | MediaPipe / transformers.js | Face-aware layout |
| Fonts | Self-hosted (`next/font/local`), curated set incl. Arabic families | Consistent render and export, no CDN dependency |
| Prompt bar | On-device command parser (V1); optional pluggable provider later | Simple, private, no cost |
| Animation (UI) | Framer Motion | Smooth panel motion |
| Testing | Vitest (unit), Playwright (e2e + visual snapshots) | Engine correctness and export fidelity |
| Lint/format | ESLint, Prettier | Standard |
| Hosting | Vercel or self-hosted Docker (Wedo VPS) | Both work |
| V2 backend | Postgres (Drizzle/Prisma), S3-compatible storage, Stripe, Auth.js | Accounts, sync, billing |

---

## 9. Proposed Repository Layout

```
thumbly/
├─ src/
│  ├─ app/                    # routes: /, /editor/[id], /projects, /templates, /api/*
│  ├─ editor/
│  │  ├─ engine/              # project model, operations, history, selection
│  │  ├─ canvas/              # react-konva scene, transformer, guides, overlays
│  │  ├─ tools/               # select, text, image, shape, sticker
│  │  ├─ panels/              # layers, properties, prompt bar, template picker
│  │  ├─ reels/               # reelsSpec, safe-zone, grid-crop, feed mock, relayout
│  │  └─ export/              # png/jpg, multi-ratio, (later) video
│  ├─ processing/             # workers: bg-remove, outline, filters, face-detect
│  ├─ prompt/                 # command parser, suggestions, headline templates
│  ├─ data/                   # templates, text presets, fonts catalog, stickers
│  ├─ storage/                # IndexedDB adapters, migrations
│  ├─ components/ui/          # design-system primitives
│  └─ lib/                    # utils, hashing, geometry
├─ public/fonts, public/stickers, public/templates
├─ tests/ (unit + e2e)
├─ HLD.md
└─ package.json
```

---

## 10. Key Flows

**A. New cover from scratch**
1. Pick template or blank → 2. drop photo → 3. auto bg-remove + outline → 4. choose text preset, type hook → 5. safe-zone and grid-crop check → 6. export PNG.

**B. Prompt edit**
1. User selects a layer, types "make this bigger and orange" → 2. client sends prompt + selection + scene summary → 3. server returns `Operation[]` → 4. client validates and applies as one undo step → 5. user keeps or undoes.

**C. Batch series (V2)**
1. Choose template + brand kit → 2. upload CSV (title, image) → 3. engine maps columns to layer bindings → 4. renders N covers in workers → 5. ZIP download.

---

## 11. Non-Functional Requirements

| Area | Target |
|---|---|
| Performance | Interaction ≥ 60 fps at ≤ 30 layers; export ≤ 2 s for a 1080×1920 PNG; bg-remove ≤ 5 s typical on a laptop |
| Bundle | Editor route < 400 KB gz initial JS; WASM models lazy-loaded on first use |
| Privacy | MVP: nothing leaves the device. If an optional provider is added later, the UI says clearly when data is sent |
| Reliability | Autosave every change (debounced); crash-safe restore from IndexedDB |
| Compatibility | Latest Chrome, Safari, Edge, Firefox; iOS Safari for basic editing |
| Accessibility | WCAG 2.2 AA for app UI |
| i18n | UI in EN + AR (RTL layout mirrored); content typography handles mixed-direction text |
| Security | Server-side keys only (if any provider is added); zod-validated inputs; CSP; SVG/sticker sanitisation; upload type/size limits |
| Observability | Privacy-respecting analytics (opt-in), error reporting (Sentry) |

---

## 12. Testing Strategy
- **Unit:** operation reducers, history (undo/redo inverses), re-layout maths, safe-zone geometry, zod schemas.
- **Property tests:** any operation sequence followed by full undo returns the original project.
- **Visual regression:** Playwright renders templates to PNG and diffs snapshots (guards font and export drift).
- **Prompt parser:** a table of command → expected-operation cases.
- **e2e:** upload → bg-remove → text → export happy path.

---

## 13. Delivery Plan

| Milestone | Contents | Est. |
|---|---|---|
| **M0: Foundations** | Next.js scaffold, design tokens, engine skeleton (Project, Operation, history), Konva stage in phone frame | 3–4 days |
| **M1: Editor core** | Layers, transform/snap/guides, text, shapes, undo/redo, autosave | 1–1.5 wks |
| **M2: Reels smarts** | Safe zones, grid-crop preview, PNG/JPG export | 3–4 days |
| **M3: Image power** | Upload/paste, bg-remove, sticker outline, text presets, Arabic fonts/RTL | 1 wk |
| **M4: Templates + polish** | 8–12 templates, projects page, landing page, a11y pass → **MVP** | 1 wk |
| **M5: Say-it (V1)** | Prompt bar, "this" selection, headline generator, brand kit, scroll-test, readability score | 1.5 wks |
| **M6: V2** | Accounts, sync, credits, A/B variants, batch mode, animated covers | TBD |

---

## 14. Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| Instagram changes UI or crop rules | Wrong safe zones | Config-driven `reelsSpec`, versioned, easy to update; label "verified on <date>" |
| Bg-removal model size/speed | Slow first use | Lazy-load, progress UI, cache model in browser, allow a server fallback |
| Font/Arabic shaping differences between preview and export | Mismatch | Canvas text uses the same fonts (self-hosted); visual regression tests; test Arabic ligatures early |
| Konva performance with heavy filters | Jank | Cache filtered layers as bitmaps, run heavy passes in workers |
| Prompt command misunderstood | Wrong edit | Suggestion chips, friendly fallback message, one-step undo |
| Copyright of stickers/fonts/templates | Legal | Only OFL/CC0 or original assets; record licences in `data/` |
| Scope creep | Delays | Strict MVP line (Section 2); everything else behind phases |

---

## 15. Open Questions
1. Audience and market: creators broadly, or Wedo/Balady clients specifically? This affects templates and Arabic priority.
2. Monetisation: free tool, credits , or internal-only?
3. Do we ever want free-form AI prompts, or is the simple command parser enough?
4. Hosting target: Vercel or the existing Docker VPS?
5. Brand name and domain (replace the "Thumbly" placeholder).
6. Should the MVP include the prompt bar to carry the mtioon-style personality, or hold it until V1?

---

## 16. Recommended Next Step
Approve the MVP line in Section 2, then start **M0**: scaffold Next.js + TypeScript + Tailwind + Konva + Zustand/Immer, define the `Project`/`Operation` schema, and render the phone-frame stage with the safe-zone overlay.
