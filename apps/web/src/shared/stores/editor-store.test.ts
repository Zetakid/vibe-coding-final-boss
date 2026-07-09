import { beforeEach, describe, expect, it } from "vitest";

import {
  ANIMATION_PRESETS,
  DEFAULT_SCENE,
  makeCodeElement,
  makeTextElement,
  migrateV1ToScene,
  coerceToScene,
} from "@/entities/scene";
import { DEFAULT_DOC } from "@/entities/snippet";
import {
  activeSlide,
  firstCodeElement,
  redo,
  resetHistoryGrouping,
  undo,
  useEditorStore,
} from "./editor-store";

async function tick(ms = 400) {
  await new Promise((r) => setTimeout(r, ms));
}

describe("editor store (scene v3)", () => {
  beforeEach(() => {
    resetHistoryGrouping();
    useEditorStore.getState().reset();
    useEditorStore.temporal.getState().clear();
    resetHistoryGrouping();
  });

  it("starts with the default scene", () => {
    const s = useEditorStore.getState();
    expect(s.doc.schemaVersion).toBe(3);
    expect(s.doc.slides).toHaveLength(1);
    expect(s.activeSlideId).toBe(s.doc.slides[0]!.id);
  });

  it("adds and removes slides, keeping at least one", () => {
    const s = useEditorStore.getState();
    s.addSlide();
    expect(useEditorStore.getState().doc.slides).toHaveLength(2);
    const [first, second] = useEditorStore.getState().doc.slides;
    useEditorStore.getState().removeSlide(second!.id);
    expect(useEditorStore.getState().doc.slides).toHaveLength(1);
    useEditorStore.getState().removeSlide(first!.id); // last slide is protected
    expect(useEditorStore.getState().doc.slides).toHaveLength(1);
  });

  it("reorders slides", () => {
    useEditorStore.getState().addSlide();
    const [a, b] = useEditorStore.getState().doc.slides.map((s) => s.id);
    useEditorStore.getState().moveSlide(b!, -1);
    expect(useEditorStore.getState().doc.slides.map((s) => s.id)).toEqual([b, a]);
  });

  it("adds, updates, and removes elements on the active slide", () => {
    const el = makeTextElement({ text: "hello" });
    useEditorStore.getState().addElement(el);
    let slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.at(-1)?.id).toBe(el.id);

    useEditorStore.getState().updateElement(el.id, { x: 300, y: 200 });
    slide = activeSlide(useEditorStore.getState());
    const updated = slide.elements.find((e) => e.id === el.id)!;
    expect(updated.x).toBe(300);

    useEditorStore.getState().removeElement(el.id);
    slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.find((e) => e.id === el.id)).toBeUndefined();
  });

  it("edits code snippets and autodetects language from title", () => {
    const code = firstCodeElement(activeSlide(useEditorStore.getState()))!;
    useEditorStore.getState().setCodeTitle(code.id, "script.py");
    const after = firstCodeElement(activeSlide(useEditorStore.getState()))!;
    expect(after.snippet.title).toBe("script.py");
    expect(after.snippet.language).toBe("python");
  });

  it("undo/redo works across element edits", async () => {
    const code = firstCodeElement(activeSlide(useEditorStore.getState()))!;
    useEditorStore.getState().updateCodeSnippet(code.id, { fontSize: 20 });
    await tick();
    useEditorStore.getState().updateCodeSnippet(code.id, { fontSize: 24 });
    expect(firstCodeElement(activeSlide(useEditorStore.getState()))!.snippet.fontSize).toBe(24);
    undo();
    expect(firstCodeElement(activeSlide(useEditorStore.getState()))!.snippet.fontSize).toBe(20);
    redo();
    expect(firstCodeElement(activeSlide(useEditorStore.getState()))!.snippet.fontSize).toBe(24);
  });

  it("removes multiple elements at once", () => {
    const a = makeTextElement({ text: "a" });
    const b = makeTextElement({ text: "b" });
    useEditorStore.getState().addElement(a);
    useEditorStore.getState().addElement(b);
    useEditorStore.getState().removeElements([a.id, b.id]);
    const slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.find((e) => e.id === a.id || e.id === b.id)).toBeUndefined();
  });

  it("moves a group of elements by the same delta", () => {
    const a = makeTextElement({ text: "a", x: 10, y: 10 });
    const b = makeTextElement({ text: "b", x: 50, y: 60 });
    useEditorStore.getState().addElement(a);
    useEditorStore.getState().addElement(b);
    useEditorStore.getState().moveElements([a.id, b.id], 5, -5);
    const slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.find((e) => e.id === a.id)).toMatchObject({ x: 15, y: 5 });
    expect(slide.elements.find((e) => e.id === b.id)).toMatchObject({ x: 55, y: 55 });
  });

  it("z-order: bringToFront/sendToBack put elements above/below everything else", () => {
    const code = firstCodeElement(activeSlide(useEditorStore.getState()))!; // z: 0
    const a = makeTextElement({ text: "a" }); // z: 1
    const b = makeTextElement({ text: "b" }); // z: 2
    useEditorStore.getState().addElement(a);
    useEditorStore.getState().addElement(b);

    useEditorStore.getState().sendToBack([b.id]);
    let slide = activeSlide(useEditorStore.getState());
    const zOf = (id: string) => slide.elements.find((e) => e.id === id)!.z;
    expect(zOf(b.id)).toBeLessThan(zOf(code.id));
    expect(zOf(b.id)).toBeLessThan(zOf(a.id));

    useEditorStore.getState().bringToFront([code.id]);
    slide = activeSlide(useEditorStore.getState());
    const zOf2 = (id: string) => slide.elements.find((e) => e.id === id)!.z;
    expect(zOf2(code.id)).toBeGreaterThan(zOf2(a.id));
    expect(zOf2(code.id)).toBeGreaterThan(zOf2(b.id));
  });

  it("z-order: bringForward/sendBackward swap with the next neighbor, no-op at the ends", () => {
    const code = firstCodeElement(activeSlide(useEditorStore.getState()))!; // z: 0 (bottom)
    const a = makeTextElement({ text: "a" }); // z: 1
    useEditorStore.getState().addElement(a);

    useEditorStore.getState().sendBackward(code.id); // already at the bottom
    let slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.find((e) => e.id === code.id)!.z).toBe(0);

    useEditorStore.getState().bringForward(code.id);
    slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.find((e) => e.id === code.id)!.z).toBeGreaterThan(
      slide.elements.find((e) => e.id === a.id)!.z,
    );
  });

  it("sets reveal mode and manages highlight keyframes on a slide", () => {
    const slideId = useEditorStore.getState().activeSlideId;
    useEditorStore.getState().setRevealMode(slideId, "line");
    expect(activeSlide(useEditorStore.getState()).revealMode).toBe("line");

    useEditorStore.getState().addHighlightKeyframe(slideId, { at: 0.5, lines: [2, 4] });
    useEditorStore.getState().addHighlightKeyframe(slideId, { at: 0.2, lines: [1, 1] });
    let highlights = activeSlide(useEditorStore.getState()).highlights!;
    expect(highlights.map((k) => k.at)).toEqual([0.2, 0.5]); // kept sorted

    // Re-adding the same `at` replaces rather than duplicates.
    useEditorStore.getState().addHighlightKeyframe(slideId, { at: 0.2, lines: [1, 2] });
    highlights = activeSlide(useEditorStore.getState()).highlights!;
    expect(highlights).toHaveLength(2);
    expect(highlights.find((k) => k.at === 0.2)?.lines).toEqual([1, 2]);

    useEditorStore.getState().removeHighlightKeyframe(slideId, 0.2);
    highlights = activeSlide(useEditorStore.getState()).highlights!;
    expect(highlights).toEqual([{ at: 0.5, lines: [2, 4] }]);
  });

  it("applies an animation preset to the active slide", () => {
    const preset = ANIMATION_PRESETS.find((p) => p.id === "walkthrough")!;
    useEditorStore.getState().applyAnimationPreset(preset);
    const slide = activeSlide(useEditorStore.getState());
    expect(slide.revealMode).toBe("line");
    expect(slide.highlights).toEqual(preset.highlights);
    expect(slide.highlights).not.toBe(preset.highlights); // copied, not shared
  });

  it("backgrounds are independent per slide", () => {
    const s = useEditorStore.getState();
    s.addSlide();
    const [firstId, secondId] = useEditorStore.getState().doc.slides.map((sl) => sl.id);
    useEditorStore.getState().setActiveSlide(secondId!);
    useEditorStore.getState().setBackground({ type: "solid", color: "#ff0000" });
    const slides = useEditorStore.getState().doc.slides;
    expect(slides.find((sl) => sl.id === secondId)!.background.color).toBe("#ff0000");
    expect(slides.find((sl) => sl.id === firstId)!.background.color).not.toBe("#ff0000");
  });

  it("a new slide starts as a copy of the active slide's background", () => {
    useEditorStore.getState().setBackground({ type: "solid", color: "#00ff00" });
    useEditorStore.getState().addSlide();
    const slides = useEditorStore.getState().doc.slides;
    expect(slides.at(-1)!.background.color).toBe("#00ff00");
  });

  it("applyBackgroundToAllSlides copies the active slide's background to every slide", () => {
    useEditorStore.getState().addSlide();
    useEditorStore.getState().addSlide();
    const activeId = useEditorStore.getState().activeSlideId;
    useEditorStore.getState().setBackground({ type: "solid", color: "#abcdef" });
    useEditorStore.getState().applyBackgroundToAllSlides();
    const slides = useEditorStore.getState().doc.slides;
    expect(slides.every((sl) => sl.background.color === "#abcdef")).toBe(true);
    expect(useEditorStore.getState().activeSlideId).toBe(activeId);
  });

  it("applies templates to canvas + code element without touching code", () => {
    const before = firstCodeElement(activeSlide(useEditorStore.getState()))!;
    useEditorStore.getState().applyTemplate(
      {
        themeId: "nord",
        chrome: "terminal",
        background: { type: "solid", color: "#0c0a09", from: "#000", to: "#000", angle: 0 },
        padding: 56,
        radius: 10,
        shadow: 45,
        fontSize: 15,
        lineNumbers: false,
        ligatures: true,
        watermark: false,
      },
      null,
    );
    const s = useEditorStore.getState();
    const after = firstCodeElement(activeSlide(s))!;
    expect(activeSlide(s).background.color).toBe("#0c0a09");
    expect(after.snippet.themeId).toBe("nord");
    expect(after.snippet.chrome).toBe("terminal");
    expect(after.snippet.code).toBe(before.snippet.code);
  });
});

describe("scene migration", () => {
  it("migrates a v1 document into a one-slide scene", () => {
    const scene = migrateV1ToScene(DEFAULT_DOC);
    expect(scene.schemaVersion).toBe(3);
    expect(scene.slides).toHaveLength(1);
    const code = firstCodeElement(scene.slides[0]!)!;
    expect(code.snippet.code).toBe(DEFAULT_DOC.code);
    expect(scene.slides[0]!.background).toEqual(DEFAULT_DOC.background);
  });

  it("migrates a v2 document (shared canvas background) into v3 (per-slide background)", () => {
    const v2doc = {
      schemaVersion: 2 as const,
      canvas: { width: 960, height: 600, watermark: false, background: { type: "solid" as const, color: "#123456", from: "#000", to: "#000", angle: 0 } },
      slides: [
        { id: "s1", notes: "", elements: [] },
        { id: "s2", notes: "", elements: [] },
      ],
    };
    const scene = coerceToScene(v2doc)!;
    expect(scene.schemaVersion).toBe(3);
    expect(scene.slides).toHaveLength(2);
    expect(scene.slides[0]!.background).toEqual(v2doc.canvas.background);
    expect(scene.slides[1]!.background).toEqual(v2doc.canvas.background);
    expect((scene.canvas as { background?: unknown }).background).toBeUndefined();
  });

  it("coerceToScene accepts v1, v2, v3, and rejects junk", () => {
    expect(coerceToScene(DEFAULT_DOC)?.schemaVersion).toBe(3);
    expect(coerceToScene(DEFAULT_SCENE)?.schemaVersion).toBe(3);
    expect(coerceToScene({ hello: "world" })).toBeNull();
    expect(coerceToScene(null)).toBeNull();
  });

  it("multiple code elements coexist on one slide", () => {
    useEditorStore.getState().reset();
    useEditorStore.getState().addElement(makeCodeElement({ x: 500 }));
    const slide = activeSlide(useEditorStore.getState());
    expect(slide.elements.filter((e) => e.type === "code")).toHaveLength(2);
  });
});
