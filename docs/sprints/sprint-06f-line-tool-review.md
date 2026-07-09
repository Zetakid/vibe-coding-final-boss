# Ad hoc — Line/arrow tool: draw-to-create (Snappify parity) (review)

**Trigger:** product-owner request — "fix the line issue, i want it to draw line instead of putting a line directly... behave in the same way as snappify.com, draw and support custom curves and dash, dotted etc." **Status: ✅ Done**, verified live.

## What changed

Previously, clicking "Add arrow" in the left toolbar instantly dropped a fixed-length arrow at a hardcoded canvas position — there was no way to draw a line from point A to point B. Curve style, dash style, and start/end markers already existed (from an earlier sprint) but could only be set after the fact via the inspector, never by the drawing gesture itself.

The toolbar button is now a **tool**, not an instant-create action:

1. Click "Draw line/arrow" — it arms a draw mode (the button highlights, the cursor becomes a crosshair, and the tooltip explains "click canvas to place, Esc to cancel").
2. Click-drag anywhere on the slide — a live dashed preview follows the pointer as you drag.
3. Release — a real arrow element is created running from the drag's start point to its end point, gets selected, and the tool automatically returns to Select so you don't accidentally draw a second line.

A plain click with no drag (under 6px of movement) is treated as a cancel, not a zero-length line. Pressing **Esc** while drawing cancels the in-progress line and returns to Select.

Once drawn, the existing Arrow inspector — color, thickness, straight/curved toggle, solid/dashed/dotted stroke, start/end marker pickers — works exactly as it did before; none of that needed to change, since it only ever patched style fields, never geometry.

## Implementation

- **`shared/stores/ui-store.ts`** — added `activeTool: "select" | "arrow"` and `setActiveTool()`. This is the one piece of state that didn't exist before: previously every toolbar action was a stateless instant-create, with no concept of an "armed" tool.
- **`widgets/element-toolbar/element-toolbar.tsx`** — the arrow button now calls `setActiveTool` instead of `add(makeArrowElement(...))`; shows a pressed/highlighted state while armed.
- **`widgets/editor-canvas/canvas.tsx`** — `SlideCanvas`'s existing pointer-down/move/up handlers (previously only used for marquee-select) now branch on `activeTool`: when it's `"arrow"`, the same gesture drives a draw-to-create flow instead, ending in `makeArrowElement({ x, y, dx, dy })` + `addElement`. Added a dashed live preview (`ArrowDraftPreview`) matching the real arrow's default look. While the tool is armed, elements are temporarily non-interactive (no move/resize handles intercepting clicks) so a line can be drawn starting anywhere on the slide, including over other elements — closer to how Snappify/Figma line tools behave.
- Escape handling was added to the canvas's existing keyboard-shortcut effect (previously only handled Backspace/Delete).

## Verification

- 107 unit tests pass, including 3 new tests for `ui-store`'s tool-arming behavior. `tsc --noEmit` and `next build` both clean.
- Live-verified in the browser on a scratch project (trashed afterward): drew a line by dragging, confirmed it followed the exact drag path; switched it to curved + dotted via the inspector and confirmed both render correctly on the drawn line; confirmed a plain click (no drag) does not create a stray line and cleanly re-arms Select; confirmed the tool auto-returns to Select after one successful draw.
- Note for the record: an earlier round of automated testing showed a false negative (drag appeared to do nothing) that turned out to be a hiccup in the *browser-automation* tool's synthetic mouse events, not the app — confirmed by instrumenting the handlers directly and by a clean manual retest, which worked first try.

## Scope decisions

- The separate "Add shape → Line" tool (a plain, un-styled straight-line shape, no curve/dash/markers) was left as-is — the curve/dash/dotted ask matches the *arrow* element's existing feature set, not the shape-line kind.
- After drawing one line, the tool reverts to Select rather than staying armed for repeated draws — avoids accidentally drawing extra lines on subsequent clicks, matching how every other toolbar button in the app behaves (one click, one element).
