import { describe, expect, it } from "vitest";

import { DEFAULT_MERMAID_CODE, elementTitle, makeMermaidElement } from "./factory";

describe("makeMermaidElement", () => {
  it("defaults to the starter diagram, a sensible width, and the dark panel theme", () => {
    const el = makeMermaidElement();
    expect(el.type).toBe("mermaid");
    expect(el.code).toBe(DEFAULT_MERMAID_CODE);
    expect(el.width).toBe(360);
    expect(el.theme).toBe("dark");
  });

  it("gives every element a unique id", () => {
    const a = makeMermaidElement();
    const b = makeMermaidElement();
    expect(a.id).not.toBe(b.id);
  });

  it("accepts partial overrides for source, width, theme, and position", () => {
    const el = makeMermaidElement({ code: "sequenceDiagram\n  A->>B: hi", width: 500, theme: "default", x: 10, y: 20 });
    expect(el.code).toBe("sequenceDiagram\n  A->>B: hi");
    expect(el.width).toBe(500);
    expect(el.theme).toBe("default");
    expect(el.x).toBe(10);
    expect(el.y).toBe(20);
  });
});

describe("elementTitle", () => {
  it("labels a mermaid element as 'diagram'", () => {
    expect(elementTitle(makeMermaidElement())).toBe("diagram");
  });
});
