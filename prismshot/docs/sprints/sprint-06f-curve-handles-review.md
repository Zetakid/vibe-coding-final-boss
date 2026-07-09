# Ad hoc — Line/arrow tool: independent per-endpoint curve handles (review)

**Trigger:** product-owner follow-up on the draw-to-create line tool — "still the transformation and the curve customization," then a Snappify reference screenshot showing two independent green bend handles per line: "theirs working great actually why cant ours?" **Status: ✅ Done**, verified live.

## What changed

The line tool from the previous ad hoc pass (see `sprint-06f-line-tool-review.md`) could only be curved or straightened from the inspector's Style toggle — there was no way to grab the line on canvas and bend it by hand, and no way to drag an endpoint to reshape it after drawing.

A selected arrow now shows four on-canvas grips instead of the generic resize/rotate transform box (which read as a confusing box around a diagonal line — see "Bug fixed along the way" below):

- Two **blue endpoint grips**, one at each end — drag either to move that end of the line, independent of the other.
- Two **green bend-handle grips**, one anchored near each end — drag either to bend that side of the curve, independent of the other, producing an asymmetric "hook" shape (e.g. only the start curls, the end stays straight) exactly like Snappify/Illustrator's curve editing, rather than a single shared bow that could only ever bend symmetrically.
- A thin dashed guide line connects each bend handle back to its own endpoint, same as Snappify's UI.

Dragging a bend handle automatically switches the line to "Curved" (no need to flip the inspector toggle first). Dragging an endpoint carries its own bend handle along with it, so reshaping the line doesn't flatten a curve you already dragged in. Toggling back to "Straight" via the inspector shows a clean straight line with both handles resting on the segment (not lost — toggling back to "Curved" restores the exact custom shape).

## Implementation

- **`entities/scene/model/types.ts`** — `ArrowElement` gained `c1?`/`c2?: {x, y}`, replacing an earlier single shared `bow` field from the first draft of this feature. Each is stored as an offset from its *own* endpoint (not an absolute canvas position), so moving an endpoint carries its curve handle along for free.
- **`shared/lib/arrow-geometry.ts`** — rewritten from a quadratic (single control point) to a cubic bezier (two independent control points) model. `straightHandle(dx, dy, end)` gives the "resting" position for one handle — a third of the way in from its own end, sitting exactly on the segment. `arrowGeometry()` only honors a custom `c1`/`c2` offset when the line is actually curved; while straight, both handles always compute to their resting position, regardless of any offset stored from a previous curve.
- **`widgets/editor-canvas/canvas.tsx`** — new `ArrowHandles` component renders the four grips and two dashed guides for the sole-selected arrow, replacing the generic transform box for arrows specifically. Each grip drags independently via a discriminated-union drag-state (`{kind: "start"|"end"|"c1"|"c2", ...}`), committing to the store on every pointer move (grouped into one undo step via the existing burst-grouping).
- **`widgets/editor-canvas/elements.tsx`** — path rendering switched from a `Q` (quadratic) to a `C` (cubic) SVG path command, using the two independent control points.
- **`features/style-card/inspector.tsx`** — toggling Straight → Curved with no prior handle data now seeds a gentle symmetric default arc (`defaultBentHandles`) instead of leaving both handles at zero bend.

## Bug fixed along the way

The generic selection ring (used for every other element type) traces the padded SVG's full bounding box — for a diagonal line that's a large rectangle spanning corner to corner, which read as a stray orange box rather than a selection indicator (reported via screenshot: "why this orange box coming the transform box"). Fixed by suppressing that ring specifically for arrows, since the new endpoint/bend grips already make selection obvious on their own.

## A real bug caught before shipping

A live test produced a corrupted-looking arrow with 6 blue + 3 green dots after repeated bending — reported as "the curve dot stays one but when i curve it keeps adding." Investigation traced this to the *editing session itself*: the dev server's hot-reload was live-patching the same browser tab being used for manual testing while the two-handle rewrite was still mid-edit, so the page was briefly running a mix of old and new code. It was not a data or logic bug — confirmed by reading the element's stored JSON directly (a single clean arrow object, never more than one `c1`/`c2` pair) both before and after, and by a full page reload + retest once every file edit was finished, which came out clean on the first try.

The reload+retest also caught one genuine bug, distinct from the hot-reload artifact above: a freshly drawn straight line's two green handles defaulted to a zero offset from their endpoint — i.e. they sat exactly on top of the blue endpoint grips instead of a third of the way along the segment. Being rendered after the endpoint grips in the DOM, the green dot visually covered the blue one, so a straight line looked like it had only two visible dots instead of four, and a zoomed screenshot of an endpoint showed green where blue was expected. Fixed in `arrowGeometry` by always falling back to the on-segment resting position (`straightHandle`) for an unbent handle, rather than a bare `{x: 0, y: 0}`. Verified after the fix by reading each grip's exact screen position and color directly from the DOM: two blue grips at the endpoints, two green grips cleanly separated at the segment's one-third and two-thirds marks.

## Verification

- `tsc --noEmit` clean (aside from pre-existing, unrelated Playwright type errors from a missing `@playwright/test` install in this environment).
- Live-verified end to end in the browser on the scratch project (trashed afterward): drew a fresh straight line and confirmed via direct DOM inspection that all four grips render in the correct positions and colors (2 blue endpoints, 2 green handles at the 1/3 and 2/3 marks, no overlap); dragged one bend handle and confirmed an asymmetric curve (only that side bent, switching the style to "Curved" automatically); dragged the second bend handle independently and confirmed a double-sided asymmetric arc, matching the Snappify reference image; toggled Straight → Curved → Straight → Curved via the inspector and confirmed the custom curve shape is preserved across the round trip rather than reset; confirmed the stored element data stayed a single clean object throughout, with no stray duplicate elements or segments.

## Scope decisions

- The old single-bow "snap back to straight when the bow is nearly zero" auto-revert behavior was removed rather than adapted, since it doesn't generalize to two independent handles — one side could legitimately want to stay bent while the other is dragged back near-straight, and guessing "revert to straight" from two independent values would be more surprising than helpful. Straight vs. curved is explicit now (inspector toggle, or implicitly the first time either handle is dragged).
