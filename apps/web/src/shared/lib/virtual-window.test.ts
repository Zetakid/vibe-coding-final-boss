import { describe, expect, it } from "vitest";

import { computeVirtualWindow, scrollOffsetToReveal } from "./virtual-window";

describe("computeVirtualWindow", () => {
  it("includes an overscan buffer around the visible range", () => {
    const range = computeVirtualWindow({
      scrollOffset: 500,
      viewportSize: 300,
      itemSize: 100,
      itemCount: 50,
      overscan: 2,
    });
    // visible items 5..7 (500-800px), minus 2 overscan, plus 2 overscan
    expect(range).toEqual({ startIndex: 3, endIndex: 10 });
  });

  it("clamps to the start of the list", () => {
    const range = computeVirtualWindow({
      scrollOffset: 0,
      viewportSize: 300,
      itemSize: 100,
      itemCount: 50,
      overscan: 4,
    });
    expect(range.startIndex).toBe(0);
  });

  it("clamps to the end of the list", () => {
    const range = computeVirtualWindow({
      scrollOffset: 4800,
      viewportSize: 300,
      itemSize: 100,
      itemCount: 50,
      overscan: 4,
    });
    expect(range.endIndex).toBe(50);
  });

  it("renders everything when the list is smaller than the viewport", () => {
    const range = computeVirtualWindow({
      scrollOffset: 0,
      viewportSize: 1000,
      itemSize: 100,
      itemCount: 3,
      overscan: 4,
    });
    expect(range).toEqual({ startIndex: 0, endIndex: 3 });
  });

  it("returns an empty range for an empty list", () => {
    expect(computeVirtualWindow({ scrollOffset: 0, viewportSize: 300, itemSize: 100, itemCount: 0 })).toEqual({
      startIndex: 0,
      endIndex: 0,
    });
  });
});

describe("scrollOffsetToReveal", () => {
  it("returns null when the item is already fully visible", () => {
    const result = scrollOffsetToReveal({ index: 5, itemSize: 100, viewportSize: 300, scrollOffset: 400 });
    expect(result).toBeNull();
  });

  it("scrolls forward to reveal an item past the right edge", () => {
    const result = scrollOffsetToReveal({ index: 20, itemSize: 100, viewportSize: 300, scrollOffset: 0 });
    // item spans 2000-2100, viewport is 300 wide -> reveal at 2100-300=1800
    expect(result).toBe(1800);
  });

  it("scrolls backward to reveal an item before the left edge", () => {
    const result = scrollOffsetToReveal({ index: 1, itemSize: 100, viewportSize: 300, scrollOffset: 2000 });
    expect(result).toBe(100);
  });

  it("never returns a negative offset", () => {
    const result = scrollOffsetToReveal({ index: 0, itemSize: 100, viewportSize: 300, scrollOffset: 50 });
    expect(result).toBe(0);
  });
});
