import { beforeEach, describe, expect, it } from "vitest";

import { useUiStore } from "./ui-store";

describe("ui store", () => {
  beforeEach(() => {
    useUiStore.setState({ selectedIds: [], editingId: null, activeTool: "select" });
  });

  it("defaults to the select tool", () => {
    expect(useUiStore.getState().activeTool).toBe("select");
  });

  it("setActiveTool arms and disarms the line/arrow draw tool", () => {
    useUiStore.getState().setActiveTool("arrow");
    expect(useUiStore.getState().activeTool).toBe("arrow");
    useUiStore.getState().setActiveTool("select");
    expect(useUiStore.getState().activeTool).toBe("select");
  });

  it("selecting an element does not itself change the active tool", () => {
    useUiStore.getState().setActiveTool("arrow");
    useUiStore.getState().select("e1");
    expect(useUiStore.getState().activeTool).toBe("arrow");
  });
});
