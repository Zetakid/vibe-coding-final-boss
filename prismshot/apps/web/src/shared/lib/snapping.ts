/** Axis-aligned box in canvas coordinates. */
export interface Box {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface Guide {
  axis: "x" | "y";
  /** Position of the guide line in canvas coordinates. */
  pos: number;
}

export interface SnapResult {
  x: number;
  y: number;
  guides: Guide[];
}

/** Default alignment tolerance, in canvas px, before an edge/center snaps. */
export const SNAP_THRESHOLD = 6;

function edges(v: number, size: number): [number, number, number] {
  return [v, v + size / 2, v + size];
}

/**
 * Smart-guide snapping: aligns a moving box's left/center/right and
 * top/center/bottom edges against every target box's matching edges (other
 * elements + the canvas itself), independently per axis. Returns the
 * corrected position plus the guide lines to draw, or the original position
 * with no guides when nothing is within `threshold`.
 */
export function computeSnap(
  moving: Box,
  targets: Box[],
  threshold: number = SNAP_THRESHOLD,
): SnapResult {
  const [mLeft, mCenterX, mRight] = edges(moving.x, moving.width);
  const [mTop, mCenterY, mBottom] = edges(moving.y, moving.height);

  let bestDx: number | null = null;
  let bestDxAbs = threshold;
  let vGuide: number | null = null;

  let bestDy: number | null = null;
  let bestDyAbs = threshold;
  let hGuide: number | null = null;

  for (const t of targets) {
    const [tLeft, tCenterX, tRight] = edges(t.x, t.width);
    for (const mEdge of [mLeft, mCenterX, mRight]) {
      for (const tEdge of [tLeft, tCenterX, tRight]) {
        const d = tEdge - mEdge;
        const abs = Math.abs(d);
        if (abs < bestDxAbs) {
          bestDxAbs = abs;
          bestDx = d;
          vGuide = tEdge;
        }
      }
    }

    const [tTop, tCenterY, tBottom] = edges(t.y, t.height);
    for (const mEdge of [mTop, mCenterY, mBottom]) {
      for (const tEdge of [tTop, tCenterY, tBottom]) {
        const d = tEdge - mEdge;
        const abs = Math.abs(d);
        if (abs < bestDyAbs) {
          bestDyAbs = abs;
          bestDy = d;
          hGuide = tEdge;
        }
      }
    }
  }

  const guides: Guide[] = [];
  if (vGuide !== null) guides.push({ axis: "x", pos: vGuide });
  if (hGuide !== null) guides.push({ axis: "y", pos: hGuide });

  return {
    x: moving.x + (bestDx ?? 0),
    y: moving.y + (bestDy ?? 0),
    guides,
  };
}

/** Target boxes for the canvas artboard itself: edges + center, both axes. */
export function canvasBox(width: number, height: number): Box {
  return { x: 0, y: 0, width, height };
}
