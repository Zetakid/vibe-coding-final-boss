import { describe, expect, it } from "vitest";

import { hexToRgb, hsvToRgb, normalizeHex, rgbToHex, rgbToHsv } from "./color";

describe("normalizeHex", () => {
  it("expands and lowercases a 3-digit hex", () => {
    expect(normalizeHex("#ABC")).toBe("#aabbcc");
  });

  it("adds a leading # when missing", () => {
    expect(normalizeHex("f59e0b")).toBe("#f59e0b");
  });

  it("returns null for garbage input", () => {
    expect(normalizeHex("not-a-color")).toBeNull();
    expect(normalizeHex("#12")).toBeNull();
  });
});

describe("hexToRgb / rgbToHex", () => {
  it("round-trips a known color", () => {
    expect(hexToRgb("#f59e0b")).toEqual({ r: 245, g: 158, b: 11 });
    expect(rgbToHex({ r: 245, g: 158, b: 11 })).toBe("#f59e0b");
  });

  it("returns null for invalid hex", () => {
    expect(hexToRgb("banana")).toBeNull();
  });

  it("clamps and rounds out-of-range channel values", () => {
    expect(rgbToHex({ r: 300, g: -10, b: 127.6 })).toBe("#ff0080");
  });
});

describe("rgbToHsv", () => {
  it("maps primary colors to the expected hue", () => {
    expect(rgbToHsv({ r: 255, g: 0, b: 0 })).toEqual({ h: 0, s: 1, v: 1 });
    expect(rgbToHsv({ r: 0, g: 255, b: 0 })).toEqual({ h: 120, s: 1, v: 1 });
    expect(rgbToHsv({ r: 0, g: 0, b: 255 })).toEqual({ h: 240, s: 1, v: 1 });
  });

  it("has zero saturation for grayscale", () => {
    expect(rgbToHsv({ r: 255, g: 255, b: 255 })).toEqual({ h: 0, s: 0, v: 1 });
    expect(rgbToHsv({ r: 0, g: 0, b: 0 })).toEqual({ h: 0, s: 0, v: 0 });
  });
});

describe("hsvToRgb", () => {
  it("inverts rgbToHsv for saturated colors", () => {
    const rgb = { r: 245, g: 158, b: 11 };
    const back = hsvToRgb(rgbToHsv(rgb));
    expect(Math.round(back.r)).toBe(rgb.r);
    expect(Math.round(back.g)).toBe(rgb.g);
    expect(Math.round(back.b)).toBe(rgb.b);
  });

  it("produces pure red at h=0, s=1, v=1", () => {
    const rgb = hsvToRgb({ h: 0, s: 1, v: 1 });
    expect(rgbToHex(rgb)).toBe("#ff0000");
  });

  it("produces white when saturation is 0 regardless of hue", () => {
    expect(rgbToHex(hsvToRgb({ h: 200, s: 0, v: 1 }))).toBe("#ffffff");
  });

  it("produces black when value is 0 regardless of hue/saturation", () => {
    expect(rgbToHex(hsvToRgb({ h: 90, s: 0.8, v: 0 }))).toBe("#000000");
  });

  it("wraps hue values outside [0, 360)", () => {
    expect(rgbToHex(hsvToRgb({ h: 360, s: 1, v: 1 }))).toBe(rgbToHex(hsvToRgb({ h: 0, s: 1, v: 1 })));
    expect(rgbToHex(hsvToRgb({ h: -120, s: 1, v: 1 }))).toBe(rgbToHex(hsvToRgb({ h: 240, s: 1, v: 1 })));
  });
});
