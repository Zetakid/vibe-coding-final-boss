import { beforeEach, describe, expect, it } from "vitest";

import {
  backgroundRegistry,
  exporterRegistry,
  isPluginLoaded,
  registerPlugin,
  Registry,
  templateRegistry,
  themeRegistry,
  unregisterPlugin,
} from "./registry";
import type { PrismshotPlugin, PrismshotTheme } from "./types";

describe("Registry", () => {
  it("registers and lists items", () => {
    const r = new Registry<PrismshotTheme>();
    r.register({ id: "a", label: "A", kind: "dark" }, "plugin-a");
    r.register({ id: "b", label: "B", kind: "light" }, "plugin-a");
    expect(r.list().map((t) => t.id)).toEqual(["a", "b"]);
    expect(r.get("a")?.label).toBe("A");
    expect(r.has("b")).toBe(true);
    expect(r.has("c")).toBe(false);
  });

  it("is idempotent when the same plugin re-registers the same id", () => {
    const r = new Registry<PrismshotTheme>();
    r.register({ id: "a", label: "A", kind: "dark" }, "plugin-a");
    expect(() => r.register({ id: "a", label: "A v2", kind: "dark" }, "plugin-a")).not.toThrow();
    expect(r.get("a")?.label).toBe("A v2");
  });

  it("throws when a different plugin claims an already-registered id", () => {
    const r = new Registry<PrismshotTheme>();
    r.register({ id: "a", label: "A", kind: "dark" }, "plugin-a");
    expect(() => r.register({ id: "a", label: "A", kind: "dark" }, "plugin-b")).toThrow(/collision/i);
  });

  it("unregisterAll only removes items owned by that plugin", () => {
    const r = new Registry<PrismshotTheme>();
    r.register({ id: "a", label: "A", kind: "dark" }, "plugin-a");
    r.register({ id: "b", label: "B", kind: "dark" }, "plugin-b");
    r.unregisterAll("plugin-a");
    expect(r.list().map((t) => t.id)).toEqual(["b"]);
  });
});

describe("registerPlugin / unregisterPlugin", () => {
  const plugin: PrismshotPlugin = {
    id: "test-plugin",
    name: "Test Plugin",
    version: "1.0.0",
    themes: [{ id: "test-theme", label: "Test Theme", kind: "dark" }],
    backgrounds: [{ id: "test-bg", label: "Test BG", type: "solid", color: "#000" }],
    templates: [
      { id: "test-template", name: "Test Template", description: "d", category: "c", themeId: "test-theme" },
    ],
    exporters: [{ id: "test-exporter", label: "Test Exporter", extension: "png", run: async () => ({ blob: new Blob(), filenameBase: "x" }) }],
  };

  beforeEach(() => {
    unregisterPlugin("test-plugin");
  });

  it("populates all four registries from one plugin", () => {
    registerPlugin(plugin);
    expect(themeRegistry.get("test-theme")).toBeDefined();
    expect(backgroundRegistry.get("test-bg")).toBeDefined();
    expect(templateRegistry.get("test-template")).toBeDefined();
    expect(exporterRegistry.get("test-exporter")).toBeDefined();
    expect(isPluginLoaded("test-plugin")).toBe(true);
  });

  it("is a no-op the second time (idempotent load)", () => {
    registerPlugin(plugin);
    registerPlugin(plugin);
    expect(themeRegistry.list().filter((t) => t.id === "test-theme")).toHaveLength(1);
  });

  it("unregisterPlugin removes everything the plugin contributed", () => {
    registerPlugin(plugin);
    unregisterPlugin("test-plugin");
    expect(themeRegistry.get("test-theme")).toBeUndefined();
    expect(backgroundRegistry.get("test-bg")).toBeUndefined();
    expect(templateRegistry.get("test-template")).toBeUndefined();
    expect(exporterRegistry.get("test-exporter")).toBeUndefined();
    expect(isPluginLoaded("test-plugin")).toBe(false);
  });
});
