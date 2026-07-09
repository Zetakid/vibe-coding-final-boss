import { describe, expect, it } from "vitest";

import { BACKGROUND_PRESETS, detectLanguageFromFilename } from "./constants";

describe("detectLanguageFromFilename", () => {
  it("maps common extensions", () => {
    expect(detectLanguageFromFilename("app.py")).toBe("python");
    expect(detectLanguageFromFilename("main.go")).toBe("go");
    expect(detectLanguageFromFilename("index.tsx")).toBe("tsx");
    expect(detectLanguageFromFilename("styles.CSS")).toBe("css");
    expect(detectLanguageFromFilename("deploy.sh")).toBe("bash");
  });

  it("uses the last extension only", () => {
    expect(detectLanguageFromFilename("archive.test.ts")).toBe("typescript");
  });

  it("returns null when unknown or absent", () => {
    expect(detectLanguageFromFilename("README")).toBeNull();
    expect(detectLanguageFromFilename("photo.xyz")).toBeNull();
    expect(detectLanguageFromFilename("")).toBeNull();
  });
});

const HEX = /^#[0-9a-f]{3,8}$/i;

describe("BACKGROUND_PRESETS", () => {
  it("has no duplicate ids", () => {
    const ids = BACKGROUND_PRESETS.map((p) => p.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it("every gradient preset has valid from/to hex colors", () => {
    for (const p of BACKGROUND_PRESETS) {
      if (p.value.type !== "gradient") continue;
      expect(p.value.from).toMatch(HEX);
      expect(p.value.to).toMatch(HEX);
    }
  });
});
