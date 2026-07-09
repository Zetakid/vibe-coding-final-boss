import { describe, expect, it } from "vitest";

import { exportFilename } from "./filename";

describe("exportFilename", () => {
  it("uses the title, kebab-cased", () => {
    expect(exportFilename("My Cool Snippet", "png")).toBe("my-cool-snippet.png");
  });

  it("drops an existing extension", () => {
    expect(exportFilename("fibonacci.ts", "png")).toBe("fibonacci.png");
  });

  it("strips unsafe characters", () => {
    expect(exportFilename("a/b\\c:d*e?.tsx", "png")).toBe("abcde.png");
  });

  it("falls back to 'snippet' when empty", () => {
    expect(exportFilename("   ", "png")).toBe("snippet.png");
    expect(exportFilename("§±!@#", "png")).toBe("snippet.png");
  });
});
