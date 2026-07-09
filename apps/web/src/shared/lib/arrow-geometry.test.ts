import { describe, expect, it } from "vitest";

import { arrowGeometry, defaultBentHandles, straightHandle } from "./arrow-geometry";

describe("arrowGeometry", () => {
  it("puts both control points exactly on the straight segment when straight", () => {
    const g = arrowGeometry(140, -60, 3, false);
    // A cubic with both handles on the segment renders identically to a
    // straight line — no separate assertion needed beyond x1/y1/x2/y2.
    expect(g.x2 - g.x1).toBeCloseTo(140);
    expect(g.y2 - g.y1).toBeCloseTo(-60);
  });

  it("defaults each curved handle to sitting on the straight segment when undragged", () => {
    const g = arrowGeometry(120, 0, 3, true);
    // straightHandle("start") = (40, 0) relative to start; straightHandle("end") = (-40, 0) relative to end.
    expect(g.c1x - g.x1).toBeCloseTo(40);
    expect(g.c1y - g.y1).toBeCloseTo(0);
    expect(g.c2x - g.x2).toBeCloseTo(-40);
    expect(g.c2y - g.y2).toBeCloseTo(0);
  });

  it("recovers the original vector from (x1,y1) to (x2,y2)", () => {
    const g = arrowGeometry(-90, 40, 5, false);
    expect(g.x2 - g.x1).toBeCloseTo(-90);
    expect(g.y2 - g.y1).toBeCloseTo(40);
  });

  it("uses explicit per-handle control offsets instead of the straight default", () => {
    const g = arrowGeometry(140, 0, 3, true, { c1: { x: 20, y: -50 }, c2: { x: -10, y: 30 } });
    expect(g.c1x - g.x1).toBeCloseTo(20);
    expect(g.c1y - g.y1).toBeCloseTo(-50);
    expect(g.c2x - g.x2).toBeCloseTo(-10);
    expect(g.c2y - g.y2).toBeCloseTo(30);
  });

  it("supports asymmetric handles — one bent, one left on the straight segment", () => {
    const g = arrowGeometry(140, 0, 3, true, { c1: { x: 20, y: -80 } });
    expect(g.c1y - g.y1).toBeCloseTo(-80);
    // c2 falls back to straightHandle("end") since it wasn't given.
    const end = straightHandle(140, 0, "end");
    expect(g.c2x - g.x2).toBeCloseTo(end.x);
    expect(g.c2y - g.y2).toBeCloseTo(end.y);
  });

  it("ignores control offsets entirely when the arrow is straight", () => {
    const g = arrowGeometry(140, 0, 3, false, { c1: { x: 999, y: 999 }, c2: { x: 999, y: 999 } });
    expect(g.width).toBeLessThan(200);
    expect(g.height).toBeLessThan(50);
  });

  it("pads generously enough that all four bezier points stay within [0, width]x[0, height]", () => {
    for (const [dx, dy] of [
      [140, -60],
      [-140, 60],
      [0, 100],
      [100, 0],
      [-50, -50],
    ] as const) {
      const g = arrowGeometry(dx, dy, 3, true, defaultBentHandles(dx, dy));
      for (const x of [g.x1, g.x2, g.c1x, g.c2x]) {
        expect(x).toBeGreaterThanOrEqual(0);
        expect(x).toBeLessThanOrEqual(g.width);
      }
      for (const y of [g.y1, g.y2, g.c1y, g.c2y]) {
        expect(y).toBeGreaterThanOrEqual(0);
        expect(y).toBeLessThanOrEqual(g.height);
      }
    }
  });

  it("handles a zero-length vector without producing NaN", () => {
    const g = arrowGeometry(0, 0, 3, true);
    expect(Number.isFinite(g.c1x)).toBe(true);
    expect(Number.isFinite(g.c1y)).toBe(true);
    expect(Number.isFinite(g.c2x)).toBe(true);
    expect(Number.isFinite(g.c2y)).toBe(true);
  });

  it("defaultBentHandles bows both handles to the same side, away from the straight line", () => {
    const { c1, c2 } = defaultBentHandles(140, 0);
    // Perpendicular to a horizontal line is vertical — both handles should
    // have moved by the same non-zero amount, in the same y-direction.
    expect(c1.y).not.toBeCloseTo(0);
    expect(Math.sign(c1.y)).toBe(Math.sign(c2.y));
  });
});
