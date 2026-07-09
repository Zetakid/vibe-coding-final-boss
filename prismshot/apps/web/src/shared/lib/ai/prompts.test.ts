import { describe, expect, it } from "vitest";

import { extractCodeBlock } from "./prompts";

describe("extractCodeBlock", () => {
  it("extracts a fenced block with a language tag", () => {
    const res = extractCodeBlock("```typescript\nconst x = 1;\n```");
    expect(res).toEqual({ code: "const x = 1;", language: "typescript" });
  });

  it("extracts a fenced block with no language tag", () => {
    const res = extractCodeBlock("```\nconst x = 1;\n```");
    expect(res).toEqual({ code: "const x = 1;", language: null });
  });

  it("falls back to the raw trimmed text when there's no fence at all", () => {
    const res = extractCodeBlock("  const x = 1;  ");
    expect(res).toEqual({ code: "const x = 1;", language: null });
  });

  it("ignores prose surrounding a single fenced block", () => {
    const res = extractCodeBlock("Here you go:\n\n```js\nconst x = 1;\n```\n\nHope that helps!");
    expect(res).toEqual({ code: "const x = 1;", language: "js" });
  });

  it("takes only the first block when multiple are present", () => {
    const res = extractCodeBlock("```js\nfirst();\n```\n\n```js\nsecond();\n```");
    expect(res.code).toBe("first();");
  });

  it("preserves internal blank lines and indentation", () => {
    const res = extractCodeBlock("```py\ndef f():\n    return 1\n\ndef g():\n    return 2\n```");
    expect(res.code).toBe("def f():\n    return 1\n\ndef g():\n    return 2");
  });

  it("strips only the single trailing newline before the closing fence", () => {
    const res = extractCodeBlock("```\nline one\nline two\n```");
    expect(res.code).toBe("line one\nline two");
  });
});
