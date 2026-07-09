import { describe, expect, it } from "vitest";

import { angleFromPointer, MIN_SCALE, rotationFromDrag, scaleFromPointer } from "./transform";

describe("scaleFromPointer", () => {
  const center = { x: 100, y: 100 };

  it("returns 1 when the pointer sits exactly at the natural corner distance", () => {
    expect(scaleFromPointer(center, 50, { x: 150, y: 100 })).toBeCloseTo(1);
  });

  it("scales up when the pointer is further from center", () => {
    expect(scaleFromPointer(center, 50, { x: 200, y: 100 })).toBeCloseTo(2);
  });

  it("scales down when the pointer is closer to center", () => {
    expect(scaleFromPointer(center, 50, { x: 125, y: 100 })).toBeCloseTo(0.5);
  });

  it("is rotation-invariant — same distance from center gives the same scale from any direction", () => {
    const a = scaleFromPointer(center, 50, { x: 100 + 100 / Math.SQRT2, y: 100 + 100 / Math.SQRT2 });
    const b = scaleFromPointer(center, 50, { x: 100, y: 200 });
    expect(a).toBeCloseTo(b);
  });

  it("never drops below MIN_SCALE", () => {
    expect(scaleFromPointer(center, 50, center)).toBe(MIN_SCALE);
  });

  it("degrades to 1 for a degenerate (zero) natural size", () => {
    expect(scaleFromPointer(center, 0, { x: 200, y: 200 })).toBe(1);
  });
});

describe("angleFromPointer", () => {
  const center = { x: 0, y: 0 };

  it("matches screen-space clockwise convention", () => {
    expect(angleFromPointer(center, { x: 10, y: 0 })).toBeCloseTo(0);
    expect(angleFromPointer(center, { x: 0, y: 10 })).toBeCloseTo(90);
    expect(angleFromPointer(center, { x: -10, y: 0 })).toBeCloseTo(180);
    expect(angleFromPointer(center, { x: 0, y: -10 })).toBeCloseTo(-90);
  });
});

describe("rotationFromDrag", () => {
  const center = { x: 0, y: 0 };

  it("adds the pointer's angular swing to the starting rotation", () => {
    const from = { x: 10, y: 0 }; // 0°
    const to = { x: 0, y: 10 }; // 90°
    expect(rotationFromDrag(center, from, to, 0)).toBeCloseTo(90);
    expect(rotationFromDrag(center, from, to, 45)).toBeCloseTo(135);
  });

  it("is a no-op when the pointer doesn't move", () => {
    const p = { x: 10, y: 10 };
    expect(rotationFromDrag(center, p, p, 30)).toBeCloseTo(30);
  });
});
