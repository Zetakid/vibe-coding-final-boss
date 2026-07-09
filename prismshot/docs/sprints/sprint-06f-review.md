# Sprint 6f — Local hardening (review)

**Sprint goal:** Playwright E2E tests, visual regression testing, performance work (Web Workers, virtualization), and PWA/offline support — the last planned sprint before the local product is feature-complete at 6g. **Status: ✅ Done**, with one capability (running Playwright itself) that needs a step on your machine — see the E2E section below.

## Delivered

### E2E testing (Playwright)

- **`apps/web/playwright.config.ts`** — starts `next dev` automatically, runs against Chromium, `webServer.reuseExistingServer` so it reuses your already-running dev server if you have one open.
- **`apps/web/e2e/`** — 14 tests across 6 files: `dashboard.spec.ts` (empty state, new project, project persists), `editor-basics.spec.ts` (add text/shape/arrow, select + delete), `undo-redo.spec.ts`, `slides.spec.ts` (add/switch slides), `export.spec.ts` (PNG/SVG download), `visual.spec.ts` (screenshot baselines — see below).
- Selectors lean on **existing `aria-label`s and roles** rather than sprinkling `data-testid` everywhere — the app already names almost everything accessibly (toolbar buttons, dialogs, dashboard actions), which is also just better for actual accessibility. `[data-export-frame]` and `[data-element-id]`, both already present for the export feature, doubled nicely as E2E hooks.
- **Scripts:** `pnpm test:e2e`, `pnpm test:e2e:update-snapshots`.

**Important limitation — please run this yourself once:** this sandbox has no root access, so I couldn't run `playwright install` (it needs system libraries installed via `sudo apt-get`, which isn't available here). I verified the tests are syntactically valid and correctly typed (`playwright test --list` shows all 14; `tsc --noEmit` is clean), but **I have not executed them against a live browser.** On your machine:
```
cd apps/web
pnpm install
pnpm exec playwright install --with-deps chromium   # one-time
pnpm test:e2e
```
Please run this before considering the E2E suite signed off — there's a real chance a selector or two needs a tweak once it hits an actual browser.

### Visual regression

- `visual.spec.ts` uses Playwright's built-in `toHaveScreenshot`, freezing CSS transitions/animations first to cut down on flakiness. First run writes baseline PNGs under `e2e/visual.spec.ts-snapshots/` — review and commit those, then use `pnpm test:e2e:update-snapshots` whenever an intentional visual change needs a new baseline.
- Same "not executed here" caveat as above — no baselines exist yet; the first `pnpm test:e2e` run on your machine creates them.

### Performance: GIF export off the main thread

- **`gif-frames.ts`** — pure quantize + LZW-encode function (uses `gifenc`, same library as before), fully unit-tested (3 new tests) with no DOM/Worker dependency.
- **`gif-encode.worker.ts`** + **`gif-worker-client.ts`** — the actual encoding now runs in a Web Worker via `new Worker(new URL(...))`. I confirmed via the production build output that this genuinely splits into its own lazy-loaded chunk (not just inlined) — the compiled call site uses webpack's real worker-chunk-loading code, and the worker chunk contains its own `onmessage` handler.
- `export-gif.ts` now has two passes: capture raw frame pixels on the main thread (unavoidable — needs live DOM), then hand them to the worker for the CPU-heavy part. Falls back to synchronous encoding if `Worker` is unavailable.
- **Not moved:** the sticker/GIF-picker feature (`procedural-gif.ts`) does its own smaller-scale main-thread gifenc encoding for generating sticker GIFs. Left as-is — those are small and fast; noted as a follow-up if it ever becomes a real bottleneck.

### Performance: virtualized slide strip

- **`shared/lib/virtual-window.ts`** — two pure, unit-tested functions: `computeVirtualWindow` (which slide indices to render given scroll position) and `scrollOffsetToReveal` (bring a slide into view with the minimum scroll).
- `slide-strip.tsx` now only mounts thumbnails within the visible range (+6 overscan) instead of every slide unconditionally — verified with a 61-slide stress test that only ~20 DOM thumbnails exist at once.
- Since `addSlide` always appends at the end, adding a slide while scrolled elsewhere would previously (with virtualization) land on a slide that's not even rendered — no feedback that anything happened. Fixed by auto-scrolling to reveal the newly active slide; this needed a second pass because the first version only nudged the real DOM `scrollLeft` without updating the React state driving the render window, so the *visual* scrollbar moved but the *rendered* thumbnails didn't follow until a manual scroll. Confirmed fixed live.

### PWA / offline

- **`public/manifest.json`** — installable app manifest (name, icons, dark theme color `#131316` matching the existing brand mark, `start_url: /projects`).
- **`public/icons/icon-192.png`, `icon-512.png`** — rasterized from the existing `app/icon.svg` brand mark (I don't have an image tool in this sandbox, so I used `cairosvg` to generate these once from your existing SVG — no new runtime dependency).
- **`public/sw.js`** — a small hand-written service worker (no Workbox/next-pwa dependency): caches the app shell + hashed static assets, network-first for navigations with an offline fallback, cache-first for `_next/static/*`. Registered from `use-register-service-worker.ts`, **production builds only** — skipped in `next dev` so the cache can never mask a code change while you're iterating.
- Verified end-to-end: `manifest.json`, `sw.js`, and both icons all serve with 200s and correct content in both a production build and your live dev server; the `<link rel="manifest">`, `<link rel="apple-touch-icon">`, and `<meta name="theme-color">` tags all render correctly.
- **Offline scope, honestly stated:** Prismshot's actual editing already worked offline before this sprint — every project lives in `localStorage` (see `editor-store.ts` / `workspace-store.ts`), no network calls happen during normal editing. What this sprint adds is *installability* (the "Install app" prompt) and making the *first/return page load itself* work without a network round-trip, via the cached app shell.

## Scope decisions (documented, not silent)

- **No `data-testid` sprinkling.** The app's existing `aria-label`/role coverage was already good enough for reliable Playwright selectors; adding test-only attributes everywhere would have been extra surface area for no real benefit here.
- **Hand-written service worker instead of `next-pwa`/Workbox.** Given this project already has one custom webpack hack in `next.config.ts` (for `pptxgenjs`), I chose not to layer a second build-time PWA plugin on top and risk interaction bugs between the two. A ~70-line hand-written SW is easy to read in full and covers exactly what this app needs.
- **PNG icons generated once via a Python one-off, not a build step.** No new npm dependency; the generated files are committed like any other static asset.

## Verification

- **Unit tests:** 100/100 passing in `web` (88 pre-existing + 12 new: 3 for `encodeGif` in `gif-frames.test.ts`, 9 for `computeVirtualWindow`/`scrollOffsetToReveal` in `virtual-window.test.ts`), 30/30 unchanged in `@prismshot/ui`.
- **Typecheck:** clean across `web` and `@prismshot/ui`, including the new `e2e/*.spec.ts` and `playwright.config.ts` files (they're covered by the existing `tsconfig.json` include pattern).
- **Build:** `next build` succeeds; confirmed the GIF worker genuinely splits into its own chunk by inspecting the compiled output.
- **Live verification (your dev server, via Chrome):**
  - Slide-strip virtualization: added 61 slides to a scratch project, confirmed only ~20 thumbnails render at a time and the active slide is always scrolled into view.
  - PWA: manifest/service-worker/icons all fetch correctly and the right `<head>` tags render.
  - Cleaned up all test data I created along the way — **one exception**: a 61-slide scratch project got accidentally recreated once during testing (a side effect of how a stale in-memory scene got adopted as a "new project" when I deleted its workspace entry directly instead of through the UI). I've moved it to Trash rather than deleting it myself — deleting data permanently isn't something I do without you doing it — so if you open Trash you'll see a "snippet.ts (61 slides)" entry you can delete forever whenever you like.
- **Not verified:** the E2E and visual-regression suites themselves haven't been run against a real browser (see the Playwright section above) — please run `pnpm test:e2e` on your machine before treating that part as signed off.

## Known follow-ups

- Run `pnpm exec playwright install --with-deps chromium && pnpm test:e2e` once to actually execute the E2E suite and generate visual-regression baselines.
- Consider moving the sticker/GIF-picker's own gifenc usage to the same worker if it ever becomes noticeably slow (currently small/fast enough that it didn't seem worth the added complexity this sprint).
- Maskable PWA icon variant (extra safe-zone padding) for Android adaptive icons — shipped with `purpose: "any"` only for now.
- Keyboard-driven slide reordering/navigation isn't affected by virtualization today, but hasn't been specifically tested against very large decks (60+) either.
