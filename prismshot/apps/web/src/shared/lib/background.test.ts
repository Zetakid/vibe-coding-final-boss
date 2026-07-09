import { describe, expect, it } from "vitest";

import { MESH_PRESETS, TEMPLATES, snippetDocSchema, DEFAULT_DOC } from "@/entities/snippet";
import { backgroundStyle } from "./background";

const base = { color: "#111111", from: "#f59e0b", to: "#e11d48", angle: 135 } as const;

describe("backgroundStyle", () => {
  it("builds linear gradients", () => {
    expect(backgroundStyle({ ...base, type: "gradient" }).background).toBe(
      "linear-gradient(135deg, #f59e0b, #e11d48)",
    );
  });

  it("resolves mesh presets and falls back to the first preset", () => {
    expect(backgroundStyle({ ...base, type: "mesh", meshId: "lagoon" }).background).toBe(
      MESH_PRESETS.find((m) => m.id === "lagoon")?.css,
    );
    expect(backgroundStyle({ ...base, type: "mesh", meshId: "nope" }).background).toBe(
      MESH_PRESETS[0]?.css,
    );
  });

  it("uses cover images when a URL is present, color otherwise", () => {
    const withImage = backgroundStyle({ ...base, type: "image", imageUrl: "https://x/y.png" });
    expect(withImage.backgroundImage).toContain("https://x/y.png");
    expect(withImage.backgroundSize).toBe("cover");
    expect(backgroundStyle({ ...base, type: "image" }).background).toBe("#111111");
  });

  it("handles solid and transparent", () => {
    expect(backgroundStyle({ ...base, type: "solid" }).background).toBe("#111111");
    expect(backgroundStyle({ ...base, type: "transparent" }).background).toBe("transparent");
  });
});

describe("templates", () => {
  it("every template produces a schema-valid document when applied", () => {
    for (const t of TEMPLATES) {
      const applied = { ...DEFAULT_DOC, ...t.style };
      expect(() => snippetDocSchema.parse(applied), `template ${t.id}`).not.toThrow();
    }
  });

  it("templates never override code, title, or language", () => {
    for (const t of TEMPLATES) {
      expect(t.style).not.toHaveProperty("code");
      expect(t.style).not.toHaveProperty("title");
      expect(t.style).not.toHaveProperty("language");
    }
  });
});
