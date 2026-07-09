import { describe, expect, it } from "vitest";

import { visibleChars } from "@/shared/stores/animation-store";
import { activeHighlight, MAX_GIF_FRAMES, planFrames, revealedText, type HighlightKeyframe } from "./animation";

describe("visibleChars", () => {
  it("maps progress to character counts", () => {
    expect(visibleChars(0, 100)).toBe(0);
    expect(visibleChars(0.5, 100)).toBe(50);
    expect(visibleChars(1, 100)).toBe(100);
  });

  it("clamps out-of-range progress", () => {
    expect(visibleChars(-1, 100)).toBe(0);
    expect(visibleChars(2, 100)).toBe(100);
  });
});

describe("revealedText", () => {
  const code = "line one\nline two\nline three";

  it("char mode reveals by character count", () => {
    expect(revealedText(code, 0, "char")).toBe("");
    expect(revealedText(code, 1, "char")).toBe(code);
    expect(revealedText("abcd", 0.5, "char")).toBe("ab");
  });

  it("line mode reveals whole lines only", () => {
    expect(revealedText(code, 0, "line")).toBe("");
    expect(revealedText(code, 1, "line")).toBe(code);
    // 2 of 3 lines visible at progress just over 1/3
    expect(revealedText(code, 0.4, "line")).toBe("line one\nline two");
  });

  it("clamps out-of-range progress", () => {
    expect(revealedText(code, -1, "line")).toBe("");
    expect(revealedText(code, 2, "char")).toBe(code);
  });
});

describe("activeHighlight", () => {
  const keyframes: HighlightKeyframe[] = [
    { at: 0.2, lines: [1, 1] },
    { at: 0.6, lines: [3, 5] },
    { at: 0.8, lines: null },
  ];

  it("returns null before the first keyframe", () => {
    expect(activeHighlight(keyframes, 0)).toBeNull();
    expect(activeHighlight(keyframes, 0.19)).toBeNull();
  });

  it("returns the most recent keyframe at or before progress", () => {
    expect(activeHighlight(keyframes, 0.2)).toEqual([1, 1]);
    expect(activeHighlight(keyframes, 0.5)).toEqual([1, 1]);
    expect(activeHighlight(keyframes, 0.6)).toEqual([3, 5]);
    expect(activeHighlight(keyframes, 0.75)).toEqual([3, 5]);
  });

  it("a null-lines keyframe clears the highlight from that point on", () => {
    expect(activeHighlight(keyframes, 0.8)).toBeNull();
    expect(activeHighlight(keyframes, 1)).toBeNull();
  });

  it("handles an empty timeline", () => {
    expect(activeHighlight([], 0.5)).toBeNull();
  });
});

describe("planFrames", () => {
  it("ends exactly at the total character count", () => {
    for (const total of [1, 7, 100, 5000]) {
      const plan = planFrames(total, 30);
      expect(plan.charSteps.at(-1)).toBe(total);
    }
  });

  it("never exceeds the frame budget", () => {
    const plan = planFrames(50_000, 30);
    expect(plan.charSteps.length).toBeLessThanOrEqual(MAX_GIF_FRAMES + 1);
  });

  it("is strictly increasing", () => {
    const { charSteps } = planFrames(1000, 30);
    for (let i = 1; i < charSteps.length; i++) {
      expect(charSteps[i]!).toBeGreaterThan(charSteps[i - 1]!);
    }
  });

  it("delay reflects typing speed", () => {
    const plan = planFrames(120, 60); // 1 char/frame at this size
    expect(plan.delayMs).toBe(Math.round((1 / 60) * 1000));
  });
});
