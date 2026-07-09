/**
 * Pure layout math for the arrow element's SVG: converts a (dx, dy) vector +
 * thickness + curve style into concrete coordinates, kept separate from
 * rendering so it's unit-testable without a DOM.
 *
 * Curves are cubic beziers with two INDEPENDENT control points — one
 * anchored near each end — matching Snappify/Illustrator-style curve
 * editing where either end of a line can bend on its own (an asymmetric
 * "hook"), rather than a single shared midpoint bow that only ever
 * produces a symmetric arc.
 */

export interface Point {
  x: number;
  y: number;
}

/** Bow distance for a "curved" arrow's default handle placement, as a fraction of its straight-line length. */
export const ARROW_CURVE_BOW_RATIO = 0.2;

export interface ArrowGeometry {
  width: number;
  height: number;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  /** Cubic control point 1 (local coords) — anchored near the start. */
  c1x: number;
  c1y: number;
  /** Cubic control point 2 (local coords) — anchored near the end. */
  c2x: number;
  c2y: number;
}

/**
 * The "no bend yet" position for one control handle: sitting exactly on the
 * straight segment, a third of the way in from its own end. A cubic bezier
 * with both handles here renders identically to a straight line — this is
 * what an untouched handle defaults to, and what both handles start at
 * when a straight line is first grabbed and dragged into a curve.
 */
export function straightHandle(dx: number, dy: number, end: "start" | "end"): Point {
  return end === "start" ? { x: dx / 3, y: dy / 3 } : { x: -dx / 3, y: -dy / 3 };
}

/** Gentle symmetric arc, bowed away from the straight line by a fixed ratio of its length — used when a curve is toggled on via the inspector rather than dragged by hand. */
export function defaultBentHandles(dx: number, dy: number): { c1: Point; c2: Point } {
  const len = Math.hypot(dx, dy) || 1;
  const bow = len * ARROW_CURVE_BOW_RATIO;
  const nx = -dy / len;
  const ny = dx / len;
  const start = straightHandle(dx, dy, "start");
  const end = straightHandle(dx, dy, "end");
  return {
    c1: { x: start.x + nx * bow, y: start.y + ny * bow },
    c2: { x: end.x + nx * bow, y: end.y + ny * bow },
  };
}

/**
 * @param control Offsets for the two control handles, each relative to its
 * OWN endpoint (`c1` from the start, `c2` from the end) — omit either to
 * fall back to `straightHandle` for that side. A custom offset is only used
 * when `curved` is true; while straight, both handles always sit at their
 * `straightHandle` position on the segment itself (never collapsed onto the
 * endpoints), so the on-canvas bend grips never overlap the endpoint grips.
 */
export function arrowGeometry(
  dx: number,
  dy: number,
  thickness: number,
  curved: boolean,
  control?: { c1?: Point; c2?: Point },
): ArrowGeometry {
  const c1 = curved && control?.c1 ? control.c1 : straightHandle(dx, dy, "start");
  const c2 = curved && control?.c2 ? control.c2 : straightHandle(dx, dy, "end");

  // Points in a local frame with the start at the origin — a cubic bezier
  // always stays within the convex hull of its four points, so this bounding
  // box (plus stroke/marker padding) safely contains the rendered curve.
  const startLocal = { x: 0, y: 0 };
  const endLocal = { x: dx, y: dy };
  const c1Local = { x: c1.x, y: c1.y };
  const c2Local = { x: dx + c2.x, y: dy + c2.y };
  const xs = [startLocal.x, endLocal.x, c1Local.x, c2Local.x];
  const ys = [startLocal.y, endLocal.y, c1Local.y, c2Local.y];

  const pad = thickness * 4;
  const minX = Math.min(...xs) - pad;
  const minY = Math.min(...ys) - pad;
  const width = Math.max(...xs) - Math.min(...xs) + pad * 2;
  const height = Math.max(...ys) - Math.min(...ys) + pad * 2;

  return {
    width,
    height,
    x1: startLocal.x - minX,
    y1: startLocal.y - minY,
    x2: endLocal.x - minX,
    y2: endLocal.y - minY,
    c1x: c1Local.x - minX,
    c1y: c1Local.y - minY,
    c2x: c2Local.x - minX,
    c2y: c2Local.y - minY,
  };
}
