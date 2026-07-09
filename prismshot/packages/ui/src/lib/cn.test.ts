import { describe, expect, it } from "vitest";

import { cn } from "./cn";

describe("cn", () => {
  it("merges class names", () => {
    expect(cn("a", "b")).toBe("a b");
  });

  it("resolves Tailwind conflicts (last wins)", () => {
    expect(cn("p-2", "p-4")).toBe("p-4");
    expect(cn("bg-primary", "bg-destructive")).toBe("bg-destructive");
  });

  it("handles conditional values", () => {
    expect(cn("base", false && "hidden", undefined, { active: true })).toBe("base active");
  });
});
