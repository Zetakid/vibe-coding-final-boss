# Sprint 4 — Animation & presentation (review)

**Sprint goal:** Code that types itself — animated, exportable, presentable. **Status: ✅ Done (client-side scope).**

## Delivered

- **Typing animation engine** — separate ephemeral animation store (never persisted, never in undo history); rAF driver; the canvas derives `displayDoc` by slicing code at `progress` — zero changes to the document model.
- **Playback bar** — play/pause, restart, scrub slider, 0.5×/1×/2×/4× speed, loop toggle.
- **GIF export** — deterministic: `planFrames()` (≤120 frames, exact per-frame delays), exporter steps the store, awaits each Shiki repaint via a `card-rendered` event, encodes with gifenc. Output timing is machine-independent. Progress shown while rendering.
- **Present mode** — fullscreen overlay, auto-plays typing, Space play/replay, Esc exit.

## Scope notes

MP4/WebM need server-side ffmpeg (deterministic timing is impossible with MediaRecorder client-side) → moved to the Phase 5–6 render worker, as designed in the HLD. Multi-slide presentations arrive with cloud projects (Sprint 5+).

## Verification

25/25 web tests (+11 ui) · typecheck clean · production build ✅

## Retro

- **Worked:** keeping playback state out of the editor store made GIF export drive the UI safely with no special render path.
- **Watch:** GIF file sizes on large cards — consider optional 0.75× capture scale later.
