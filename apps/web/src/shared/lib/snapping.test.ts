import { describe, expect, it } from "vitest";

import { canvasBox, computeSnap, type Box } from "./snapping";

describe("computeSnap", () => {
  it("snaps left edge to a target's left edge within threshold", () => {
    const moving: Box = { x: 103, y: 50, width: 100, height: 50 };
    const target: Box = { x: 100, y: 300, width: 40, height: 40 };
    const result = computeSnap(moving, [target]);
    expect(result.x).toBe(100);
    expect(result.guides).toContainEqual({ axis: "x", pos: 100 });
  });

  it("snaps center to center on both axes simultaneously", () => {
    // moving center (195, 195) is 5px off the target's center (200, 200); every
    // other edge pairing is far outside the threshold, so only centers snap.
    const moving: Box = { x: 185, y: 185, width: 20, height: 20 };
    const target: Box = { x: 0, y: 0, width: 400, height: 400 };
    const result = computeSnap(moving, [target]);
    expect(result.x).toBe(190); // new center = 200
    expect(result.y).toBe(190);
    expect(result.guides).toContainEqual({ axis: "x", pos: 200 });
    expect(result.guides).toContainEqual({ axis: "y", pos: 200 });
  });

  it("snaps to the canvas's own edges and center", () => {
    const canvas = canvasBox(960, 600);
    const moving: Box = { x: 478, y: -2, width: 20, height: 20 };
    const result = computeSnap(moving, [canvas]);
    expect(result.x).toBe(480); // moving's left edge locks to the canvas centerline
    expect(result.y).toBe(0); // moving's top edge locks to the canvas top
  });

  it("does nothing when no edge is within threshold", () => {
    const moving: Box = { x: 500, y: 500, width: 50, height: 50 };
    const target: Box = { x: 0, y: 0, width: 20, height: 20 };
    const result = computeSnap(moving, [target]);
    expect(result.x).toBe(moving.x);
    expect(result.y).toBe(moving.y);
    expect(result.guides).toHaveLength(0);
  });

  it("picks whichever candidate is numerically closest", () => {
    const moving: Box = { x: 100, y: 0, width: 0, height: 0 };
    const far: Box = { x: 105, y: 1000, width: 0, height: 0 }; // 5px away
    const near: Box = { x: 104, y: 1000, width: 0, height: 0 }; // 4px away
    const result = computeSnap(moving, [far, near]);
    expect(result.x).toBe(104);
  });

  it("ignores targets entirely outside the threshold on both axes", () => {
    const moving: Box = { x: 0, y: 0, width: 10, height: 10 };
    const target: Box = { x: 1000, y: 1000, width: 10, height: 10 };
    const result = computeSnap(moving, [target], 5);
    expect(result.guides).toHaveLength(0);
  });
});
