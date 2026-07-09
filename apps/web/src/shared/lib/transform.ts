export interface Point {
  x: number;
  y: number;
}

/** Minimum uniform scale a resize handle can produce — keeps elements from inverting/vanishing. */
export const MIN_SCALE = 0.1;

/**
 * Uniform scale implied by the pointer's distance from the element's center,
 * relative to how far a corner sits from center at scale 1 (half the
 * diagonal of the element's natural, unscaled bounding box). Rotation-
 * invariant by construction — scaling around the center doesn't care which
 * way the box is turned, only how far the pointer is from that center.
 */
export function scaleFromPointer(center: Point, naturalHalfDiagonal: number, pointer: Point): number {
  if (naturalHalfDiagonal <= 0) return 1;
  const dist = Math.hypot(pointer.x - center.x, pointer.y - center.y);
  return Math.max(MIN_SCALE, dist / naturalHalfDiagonal);
}

/**
 * Angle, in degrees, from `center` to `pointer` — 0° points right (+x),
 * 90° points down (+y), matching screen coordinates and CSS's clockwise
 * `rotate()` convention.
 */
export function angleFromPointer(center: Point, pointer: Point): number {
  return (Math.atan2(pointer.y - center.y, pointer.x - center.x) * 180) / Math.PI;
}

/**
 * Rotation to apply given the pointer moved from `from` to `to` around
 * `center`, added on top of `startRotation` (the element's rotation when the
 * drag began). Grabbing anywhere on the rotate handle and swinging it around
 * rotates the element by exactly that swing, regardless of the initial
 * grab angle.
 */
export function rotationFromDrag(center: Point, from: Point, to: Point, startRotation: number): number {
  return startRotation + (angleFromPointer(center, to) - angleFromPointer(center, from));
}
