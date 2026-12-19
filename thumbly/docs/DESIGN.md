# Thumbly: Design Document

> Companion to [HLD.md](./HLD.md). Defines the visual language, UX principles, tokens, components, screens and motion.
> Inspiration: [mtioon.com](https://mtioon.com/) (warm editorial, huge heavy type, one orange accent, phone-frame hero), plus the clarity of Figma/Canva editors.
> Status: Draft v0.1 · 2026-09-29

---

## 1. Design Principles

1. **The cover is the hero.** The phone-framed canvas gets the most space, and the chrome stays quiet.
2. **Say it or click it, same result.** Every prompt edit and every button click produces the same visible change and the same single undo step.
3. **Show the platform, not just the pixels.** Safe zones, grid crops and phone-size previews are first-class, never hidden in menus.
4. **Confident and warm, not corporate.** Big type, one loud colour, generous space, playful micro-motion.
5. **Zero-to-cover in 60 seconds.** Defaults must look good, and progressive disclosure keeps advanced controls out of the way.
6. **Private by default.** UI makes it clear when something runs on-device and when data leaves it.

---

## 2. Brand Personality

| Trait | Expression |
|---|---|
| Confident | Oversized, tightly tracked, heavy headlines |
| Warm | Cream backgrounds, soft radii, friendly copy |
| Playful | Springy motion, "pop" on layer creation, emoji-free but witty microcopy |
| Precise | Pixel-accurate guides, numeric fields, exact crop previews |

**Voice:** short, active, second person. *"Drop a photo."* *"That text sits under the caption. Move it up?"* No jargon, no exclamation-mark spam.

---

## 3. Design Tokens

Defined as CSS variables on `:root`, overridden for dark mode via `prefers-color-scheme` and a `data-theme` attribute.

### 3.1 Colour

| Token | Light | Dark | Use |
|---|---|---|---|
| `--bg` | `#FAF6F0` | `#141210` | App background (warm cream / warm black) |
| `--surface` | `#FFFFFF` | `#1C1916` | Panels, cards |
| `--surface-2` | `#F3EDE4` | `#25211D` | Inputs, hover, wells |
| `--stage` | `#EFE8DD` | `#0F0D0B` | Area around the phone canvas |
| `--ink` | `#151310` | `#F6F1EA` | Primary text |
| `--ink-2` | `#5C554C` | `#B9B0A4` | Secondary text |
| `--ink-3` | `#8E867B` | `#8A8175` | Tertiary, placeholders |
| `--line` | `#E4DCCF` | `#332E28` | Borders, dividers |
| `--accent` | `#FF5A1F` | `#FF6A33` | Primary actions, selection, focus |
| `--accent-ink` | `#FFFFFF` | `#1A0E08` | Text on accent |
| `--accent-soft` | `#FFE6DA` | `#3A2015` | Accent tint backgrounds |
| `--ok` | `#1F9D55` | `#3DBE75` | Success, good contrast score |
| `--warn` | `#E0A100` | `#F2B824` | Warnings, safe-zone hits |
| `--danger` | `#D6362B` | `#F0574C` | Errors, destructive |
| `--safe-zone` | `rgba(255,90,31,.14)` | same | Unsafe-area overlay fill |
| `--safe-line` | `rgba(255,90,31,.7)` | same | Unsafe-area edge, dashed |

**Rules:** one accent colour only. Status colours are for status, never decoration. All text/background pairs meet WCAG AA (4.5:1 body, 3:1 large). Never rely on colour alone. Pair with icon or label.

### 3.2 Typography

| Role | Font | Notes |
|---|---|---|
| Display (marketing, empty states) | **Bricolage Grotesque** or **Inter Tight** 800 | Tight tracking (−0.04em), huge scale |
| UI | **Inter** 400/500/600 | Body, labels, inputs |
| Arabic UI | **IBM Plex Sans Arabic** / **Noto Sans Arabic** | Mirrored layouts for RTL |
| Mono (numbers, shortcuts) | **JetBrains Mono** | Numeric fields, kbd hints |
| Cover fonts (user-facing) | 49 curated OFL faces in seven groups: Impact (Anton, Bebas Neue, Oswald, League Gothic), Chunky (Archivo Black, Bowlby One, Lilita One, Titan One), Clean (Montserrat, Poppins, Bricolage Grotesque, Space Grotesk, Unbounded, Syne, Inter), Serif (Playfair Display, DM Serif Display, Abril Fatface, Instrument Serif), Fun (Bangers, Luckiest Guy, Permanent Marker, Caveat, Pacifico, Dancing Script), Trendy (Marck Script, Coiny, Gravitas One, Fjalla One, Protest Revolution, Quicksand, Courier Prime, Racing Sans One, Antic Didone, Lexend, Gabarito, Cormorant, Instrument Sans, JetBrains Mono, Shrikhand, Chewy, Baloo 2), Arabic (Cairo, Changa, Lalezar, Reem Kufi, Tajawal, El Messiri, Rakkas). Loaded on demand. |

| Scale | Size / line-height | Use |
|---|---|---|
| `display` | clamp(3rem, 9vw, 7rem) / 0.95 | Landing hero |
| `h1` | 2rem / 1.1 | Page titles |
| `h2` | 1.25rem / 1.2 | Panel titles |
| `body` | 0.875rem / 1.45 | Default UI |
| `small` | 0.75rem / 1.4 | Hints, captions |
| `micro` | 0.6875rem / 1.3, caps, +0.06em | Section labels |

### 3.3 Spacing, radius, elevation

- **Spacing scale (4 px base):** 4, 8, 12, 16, 20, 24, 32, 48, 64.
- **Radius:** `sm` 8 (inputs, chips) · `md` 12 (buttons) · `lg` 20 (cards, panels) · `xl` 28 (phone frame, modals) · `full` (pills).
- **Elevation:**
  - `e1` `0 1px 2px rgba(20,15,10,.06)` for cards
  - `e2` `0 8px 24px rgba(20,15,10,.10)` for popovers
  - `e3` `0 24px 60px rgba(20,15,10,.18)` for phone frame and modals
- **Borders:** 1 px `--line`. Prefer border + soft shadow over heavy shadow.

### 3.4 Motion

| Token | Value | Use |
|---|---|---|
| `--ease-out` | `cubic-bezier(.2,.8,.2,1)` | Enter, hover |
| `--ease-spring` | `cubic-bezier(.34,1.56,.64,1)` | Pop-in, toggles |
| `--dur-fast` | 120 ms | Hover, press |
| `--dur-base` | 220 ms | Panels, popovers |
| `--dur-slow` | 400 ms | Page and hero transitions |

Respect `prefers-reduced-motion`: replace springs with fades, and disable parallax and looping motion.

---

## 4. Layout System

- **Breakpoints:** `sm` 640 · `md` 900 · `lg` 1200 · `xl` 1600.
- **Editor grid (≥ lg):** `[tool rail 64] [canvas flex] [right panel 320]`. The top bar is 56 px.
- **Tablet (md):** the right panel becomes a slide-over. The tool rail stays.
- **Phone (< md):** the canvas fills the screen. Tools sit in a bottom bar, and properties, layers and prompt open as **bottom sheets** with snap points at 30/60/90%.
- **Gutters:** 16 px on mobile, 24 px on desktop. No horizontal page scroll.
- **RTL:** the layout mirrors through logical properties (`margin-inline-start`, `inset-inline-*`). Canvas content is never mirrored automatically.

---

## 5. Screens

### 5.1 Landing page
- **Nav:** floating pill, centered, blurred cream, links (Templates · Features · Pricing) and an orange "Open editor" button.
- **Hero:** display type *"Say it. / See the cover."* over cream with a faint radial orange glow. Sub-copy in one line. Two CTAs: **Open editor** (orange, primary) and **Browse templates** (white pill).
- **Below the hero:** a large phone-frame editor mock that is a real, interactive mini-canvas. Users can drag a text layer on the landing page.
- **Sections:** Reels-smart (safe zones + grid demo) · Say-it prompt demo · Templates strip · Brand kit · Privacy ("your photos never leave your browser") · Pricing (later) · Footer.

### 5.2 Editor (the main screen)

```
┌──────────────────────────────────────────────────────────────────────┐
│ ‹ Projects  ·  Untitled cover ✎       ↶ ↷      [Preview ▾]  [Export] │  top bar 56
├──────┬───────────────────────────────────────────────┬───────────────┤
│  ▸   │                                               │ PROPERTIES    │
│  T   │            ┌─────────────────┐                │  Text         │
│  🖼  │            │  ▒▒ top UI ▒▒▒  │                │  Font ▾ Size  │
│  ◻   │            │                 │                │  Fill Stroke  │
│  ★   │            │   [ canvas ]    │                │  Presets ▸    │
│  ▦   │            │                 │                │───────────────│
│      │            │  ▒ caption ▒ ▒  │                │ LAYERS        │
│      │            └─────────────────┘                │  ▣ Headline   │
│      │   ( Safe zones )( Grid crop )( Phone size )   │  ▣ Cutout     │
│      │                                               │  ▣ Background │
│      │   ┌─────────────────────────────────────────┐ │───────────────│
│      │   │ ✦ Ask Thumbly…  "make this bigger"      │ │ Ask panel     │
│      │   └─────────────────────────────────────────┘ │               │
└──────┴───────────────────────────────────────────────┴───────────────┘
```

**Regions**
- **Tool rail (left):** Select, Text, Image, Shape, Sticker, Templates. Icon buttons with tooltips and shortcut hints. Active tool has an `--accent-soft` fill and accent icon.
- **Stage (centre):** `--stage` background, phone frame (radius 28, `e3`, subtle bezel) with the 1080×1920 canvas scaled to fit. Zoom 25–400%, fit, and pan with space+drag.
- **View chips (below the stage):** toggle pills for *Safe zones*, *Grid crop*, *Phone size*, *Grayscale*. These are the platform-aware features and must always be visible.
- **Prompt bar (bottom of stage):** a full-width pill with a sparkle icon, placeholder examples that rotate, and a chip showing the current context (*"Pointing at: Headline"*). Enter sends, Esc cancels.
- **Right panel:** context-aware **Properties** on top, then **Layers**. A single scroll area with sticky section headers.
- **Top bar:** project name (inline edit), undo/redo, **Preview** dropdown (Feed mock, Grid mock, Scroll test), and the primary orange **Export** button.

### 5.3 Preview modes
| Mode | What it shows |
|---|---|
| **Safe zones** | Dashed orange bands over the top, bottom and right rail, labelled ("Caption area"). Layers that intrude get a small warning dot in the Layers list. |
| **Grid crop** | Dims everything outside the 3:4 crop, with lighter guides for 4:5 and 1:1. Includes a mini profile-grid strip with the cover among sample tiles. |
| **Phone size** | Renders at a true ~110 px-wide thumbnail beside a mock feed, with a readability score chip. |
| **Grayscale** | Desaturates the canvas to check hierarchy. |

### 5.4 Export dialog
Modal (radius 28) with a live preview on the left and settings on the right:
- Format (PNG / JPG), quality slider, ratio checklist (9:16 master, 3:4, 4:5, 1:1), filename.
- Pre-flight checklist with ✓/⚠: *text inside safe zone*, *contrast OK*, *face not covered*, *resolution OK*.
- Buttons: **Download** (primary), **Copy to clipboard**.

### 5.5 Templates gallery
- Masonry grid of 9:16 cards with hover-to-preview. Filter chips by category (Podcast, Tutorial, Recipe, Travel, Fitness, Real estate, Product, Before/After, Listicle). Search field. **Use template** appears on hover.
- "Surprise me" re-roll button.

### 5.6 Projects
- Grid of recent covers with rename/duplicate/delete in a kebab menu, a "New cover" card first, and an empty state with a friendly illustration and a single CTA.

### 5.7 Brand kit (V1)
- Sections for Logo, Colours (swatches with hex), Fonts, Watermark position. A live mini-preview of a cover updates as values change.

---

## 6. Component Specs

| Component | Spec |
|---|---|
| **Button (primary)** | Height 40 (32 compact), radius `full` on marketing and `md` in the editor, bg `--accent`, text `--accent-ink`, hover lifts 1 px + brighter, press scales .97, focus ring 2 px accent + 2 px offset |
| **Button (secondary)** | `--surface` with 1 px `--line`, hover `--surface-2` |
| **Icon button** | 36 × 36, radius `md`, tooltip after 400 ms |
| **Input / numeric field** | Height 32, `--surface-2`, radius `sm`, scrub-to-change on label drag, arrow keys ±1 (Shift ±10) |
| **Slider** | 4 px track, 16 px thumb, accent fill, live value tooltip |
| **Segmented control** | Pill container, sliding accent-soft indicator |
| **Toggle chip** | Pill, off = outline, on = `--accent-soft` + accent text + check |
| **Colour picker** | Popover: saturation square, hue bar, hex input, **Brand** and **Recent** swatches, eyedropper (when supported) |
| **Font picker** | Searchable list with each name rendered in its own face, Arabic and Latin groups, favourites |
| **Layer row** | 36 px: thumbnail, name (double-click rename), eye, lock; drag handle to reorder; selected row = accent-soft; warning dot for safe-zone intrusion |
| **Preset tile** | 88 × 88 live-rendered sample of the text preset, hover shows name, click applies to the selected text |
| **Toast** | Bottom centre pill, 3 s, with an **Undo** action for destructive or prompt edits |
| **Modal** | Radius 28, `e3`, backdrop blur, trap focus, Esc closes |
| **Tooltip** | Dark pill, 12 px, shortcut shown in mono |
| **Command palette** | ⌘/Ctrl+K, centered modal, fuzzy search across actions, layers and templates |
| **Empty states** | Icon, one-line explanation, one primary action |

---

## 7. Canvas Interaction Design

- **Selection:** click to select, shift-click to multi-select, marquee drag on empty stage. Handles are 10 px white squares with an accent border. The rotate handle sits above the top-centre.
- **Guides:** magnetic snapping to canvas centre, edges, safe-zone edges and other layers, with accent-coloured guide lines and distance labels.
- **Text editing:** double-click for in-place edit with a floating mini-toolbar (font, size, colour, B/I, align, direction toggle). Auto direction detection for Arabic input.
- **Image layers:** on drop, the *Remove background* chip appears above the image. Progress is shown as an inline ring. After the cutout, *Outline* appears with a colour swatch and width slider.
- **Safe-zone feedback:** while dragging a layer into an unsafe band, the band pulses gently and a toast-free inline label says *"Under the caption"*.
- **Undo:** one user action, one prompt command, or one preset application is exactly one undo step.
- **Shortcuts:** V select, T text, I image, S shape · ⌘Z / ⇧⌘Z · ⌘D duplicate · ⌘G group · [ ] reorder · Space pan · ⌘+/− zoom · ⌘K palette · ⌘E export.
- **Touch:** pinch-zoom, two-finger pan, long-press for the context menu, larger 44 px handles.

---

## 8. "Say-it" Prompt Experience

1. **Context chip** shows what "this" refers to (*Pointing at: Headline* or *Whole cover*).
2. **Suggestions row** (contextual quick prompts): *Make it bolder · Match my brand · Add a sticker outline · Try a yellow theme · Rewrite the hook*.
3. On send: the bar shows a short animated state (*"Working on it…"*), then the canvas changes and a toast reads *"Made the headline bigger and orange. Undo"*.
4. **Failures are human:** *"I couldn't do that one. Try naming a layer or a colour."* There is never a raw error.
5. **Hook generator:** opens a small popover with 5 headline options. Clicking one applies it to the text layer, with shuffle and shorter/punchier tweaks.
6. **Simple by default:** commands are understood on-device. The bar shows what it understands as suggestion chips.

---

## 9. Motion Design

| Moment | Behaviour |
|---|---|
| Layer added | Scale .92 → 1 with spring, plus a brief accent outline flash |
| Layer deleted | Fade + scale to .96 over 120 ms |
| Preset applied | Cross-fade text render over 160 ms |
| Panel open/close | Slide + fade, `--dur-base`, `--ease-out` |
| Bottom sheet | Spring with snap points |
| Safe-zone toggle | Bands wipe in from their edges |
| Export success | Phone frame does a small "flip up" and a check appears |
| Landing hero | Headline words rise in a stagger, the phone mock floats ±4 px slowly |

All motion is under 400 ms except ambient loops, and all of it is disabled or reduced under `prefers-reduced-motion`.

---

## 10. Content and Microcopy

| Place | Copy |
|---|---|
| Empty projects | *"No covers yet. Make your first one."* |
| Prompt placeholder (rotating) | *"Make the headline bigger…" · "Swap to a yellow theme…" · "Add a sticker outline…"* |
| Safe-zone warning | *"This text sits under the caption."* |
| Low contrast | *"Hard to read at phone size. Try a stroke or a darker background."* |
| BG remove loading | *"Cutting you out… (this runs on your device)"* |
| Export success | *"Saved. Post it and watch the taps."* |

Arabic copy is written natively, not machine-translated, and reviewed by a fluent speaker before launch.

---

## 11. Accessibility

- WCAG 2.2 AA throughout, and the accent orange is checked against cream for large text and against `--accent-ink` for buttons.
- Fully keyboard operable: every canvas action has a non-pointer path (arrow-key nudge, Tab through layers, Enter to edit text).
- The layer list is an ARIA `listbox` with roving tabindex, and reorder is available through `Alt+↑/↓`.
- Visible focus rings (2 px accent + offset), never removed.
- Live-region announcements for prompt edits and export results.
- Minimum target size 32 px on desktop and 44 px on touch.
- Colour-blind safe: warnings always carry an icon and label.
- Screen-reader alt text is offered for the exported cover (optional field).

---

## 12. Dark Mode

- Follows system preference with a manual toggle, using the token table in 3.1. The stage becomes a near-black warm tone so the cover stays the brightest object.
- The phone frame gets a subtle inner border in dark mode for separation.
- Marketing pages keep the cream identity in light mode and switch to a warm-black variant in dark mode. The accent stays orange.

---

## 13. Iconography and Illustration

- **Icons:** Lucide (1.5 px stroke, rounded), 20 px default, 16 px in dense panels.
- **Illustration:** minimal line drawings in `--ink` with one orange accent fill, used only in empty states and the landing page.
- **Sticker pack (built-in):** arrows, circles, "NEW", "FREE", sparkle, underline swipes, speech bubbles, reaction shapes. Only original or CC0 assets, with licences recorded.

---

## 14. Text Style Presets (v1 catalogue)

| Preset | Look |
|---|---|
| **Impact Slab** | Ultra-condensed caps, thick black stroke, hard drop shadow |
| **Marker** | Handwritten face on a highlighter swipe |
| **Neon** | Thin bright fill with layered glow |
| **Cut-out Paper** | Rotated words on torn-paper blocks |
| **3D Extrude** | Chunky letters with stepped depth shadow |
| **Glitch** | RGB-split offset copies |
| **Editorial Serif** | Large Instrument-style serif, tight leading |
| **Sticker** | White thick outline with soft shadow |
| **Arabic Bold** | Cairo/Tajawal heavy, accent underline swipe |
| **Arabic Calligraphic** | Reem Kufi / El Messiri with a soft glow |

Each preset is data (font, fill, stroke, shadow, effect stack), so users and the prompt bar can apply, tweak and save them.

---

## 15. Design Deliverables and Handoff

1. **Tokens file:** `src/styles/tokens.css` (generated from Section 3) plus a Tailwind theme mapping.
2. **Component library:** `src/components/ui/*` with a Storybook or an internal `/dev/ui` page showing every state (default, hover, focus, active, disabled, loading, error) in light, dark, LTR and RTL.
3. **Screens:** Figma frames (or HTML mocks) for the landing page, editor (desktop, tablet, phone), preview modes, export dialog, templates and brand kit.
4. **Prototype checks before build:** the profile-grid crop preview and the safe-zone overlay tested with real Reels covers.
5. **Visual regression baselines** (Playwright) for the tokens page and the templates.

---

## 16. Open Design Questions
1. Final brand name, logo and wordmark (the current name is a placeholder).
2. Display font choice: Bricolage Grotesque (more personality) vs Inter Tight (safer).
3. Should the landing page demo be a full interactive mini-editor, or a lighter scripted animation?
4. Phone frame: generic bezel, or an abstract IG-agnostic device outline to avoid trademark issues? (Recommended: generic.)
5. Arabic-first UI (default RTL) or English-first with Arabic toggle?
