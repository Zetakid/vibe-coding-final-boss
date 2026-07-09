import { describe, expect, it } from "vitest";

import { bounceY, pulseRadius, sparkleScale, spinAngle } from "./procedural-gif";

describe("pulseRadius", () => {
  it("starts and ends at the midpoint of one full sine cycle", () => {
    expect(pulseRadius(0, 16, 10, 40)).toBeCloseTo(25);
    expect(pulseRadius(16, 16, 10, 40)).toBeCloseTo(25);
  });

  it("peaks at the max a quarter of the way through the cycle", () => {
    expect(pulseRadius(4, 16, 10, 40)).toBeCloseTo(40);
  });

  it("stays within [min, max]", () => {
    for (let f = 0; f <= 16; f++) {
      const r = pulseRadius(f, 16, 10, 40);
      expect(r).toBeGreaterThanOrEqual(10 - 1e-9);
      expect(r).toBeLessThanOrEqual(40 + 1e-9);
    }
  });
});

describe("spinAngle", () => {
  it("sweeps linearly from 0 to 360 across the loop", () => {
    expect(spinAngle(0, 16)).toBe(0);
    expect(spinAngle(8, 16)).toBe(180);
    expect(spinAngle(16, 16)).toBe(360);
  });
});

describe("bounceY", () => {
  it("is zero at the start, end, and midpoint (ground level)", () => {
    expect(bounceY(0, 16, 50)).toBeCloseTo(0);
    expect(bounceY(8, 16, 50)).toBeCloseTo(0);
    expect(bounceY(16, 16, 50)).toBeCloseTo(0);
  });

  it("peaks at the full travel distance a quarter through the cycle", () => {
    expect(bounceY(4, 16, 50)).toBeCloseTo(50);
  });

  it("never goes negative", () => {
    for (let f = 0; f <= 16; f++) {
      expect(bounceY(f, 16, 50)).toBeGreaterThanOrEqual(-1e-9);
    }
  });
});

describe("sparkleScale", () => {
  it("stays within [0, 1]", () => {
    for (let f = 0; f < 16; f++) {
      for (let i = 0; i < 5; i++) {
        const s = sparkleScale(f, 16, i, 5);
        expect(s).toBeGreaterThanOrEqual(0);
        expect(s).toBeLessThanOrEqual(1);
      }
    }
  });

  it("phase-offsets each point so they don't all twinkle in unison", () => {
    const frame = 0;
    const a = sparkleScale(frame, 16, 0, 5);
    const b = sparkleScale(frame, 16, 1, 5);
    expect(a).not.toBeCloseTo(b);
  });
});
