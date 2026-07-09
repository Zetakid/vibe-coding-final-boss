export interface VirtualWindowRange {
  /** First index to render (inclusive). */
  startIndex: number;
  /** Index to stop rendering at (exclusive). */
  endIndex: number;
}

/**
 * Computes which slice of a fixed-size, evenly-spaced 1D list falls within
 * (plus a small overscan buffer around) a scrolled viewport, so a caller can
 * render only that slice of DOM nodes — e.g. the slide strip — instead of
 * every item unconditionally. Pure so it's cheap to unit test without a DOM.
 */
export function computeVirtualWindow({
  scrollOffset,
  viewportSize,
  itemSize,
  itemCount,
  overscan = 4,
}: {
  scrollOffset: number;
  viewportSize: number;
  itemSize: number;
  itemCount: number;
  overscan?: number;
}): VirtualWindowRange {
  if (itemCount <= 0 || itemSize <= 0) return { startIndex: 0, endIndex: 0 };
  const rawStart = Math.floor(scrollOffset / itemSize) - overscan;
  const rawEnd = Math.ceil((scrollOffset + viewportSize) / itemSize) + overscan;
  const startIndex = Math.max(0, rawStart);
  const endIndex = Math.min(itemCount, Math.max(startIndex, rawEnd));
  return { startIndex, endIndex };
}

/**
 * If item `index` isn't fully visible in a viewport currently scrolled to
 * `scrollOffset`, returns the scroll offset that brings it just into view
 * (scrolling the minimum distance — left edge if it's above/before the
 * viewport, right edge if below/after). Returns `null` if it's already
 * visible, so callers can skip scrolling and avoid jarring jumps.
 */
export function scrollOffsetToReveal({
  index,
  itemSize,
  viewportSize,
  scrollOffset,
}: {
  index: number;
  itemSize: number;
  viewportSize: number;
  scrollOffset: number;
}): number | null {
  const itemStart = index * itemSize;
  const itemEnd = itemStart + itemSize;
  if (itemStart < scrollOffset) return itemStart;
  if (itemEnd > scrollOffset + viewportSize) return Math.max(0, itemEnd - viewportSize);
  return null;
}
