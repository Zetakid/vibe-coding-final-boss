import { DEFAULT_CODE, DEFAULT_DOC, type Background, type SnippetDoc } from "@/entities/snippet";
import type {
  ArrowElement,
  CanvasSpec,
  CodeElement,
  ImageElement,
  MermaidElement,
  SceneDoc,
  SceneElement,
  ShapeElement,
  Slide,
  TextElement,
} from "./types";

/** A tiny, always-valid starter diagram — mirrors DEFAULT_CODE's role for code elements. */
export const DEFAULT_MERMAID_CODE = `flowchart LR
  A[Request] --> B{Cached?}
  B -- yes --> C[Return cache]
  B -- no --> D[Fetch + store]
  D --> C
`;

export function elementId(): string {
  return `e_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function slideId(): string {
  return `s_${Date.now().toString(36)}${Math.random().toString(36).slice(2, 7)}`;
}

export function makeCodeElement(partial?: Partial<CodeElement>): CodeElement {
  return {
    id: elementId(),
    type: "code",
    x: 120,
    y: 90,
    z: 0,
    snippet: {
      code: DEFAULT_CODE,
      language: "typescript",
      themeId: "github-dark-default",
      title: "snippet.ts",
      chrome: "window",
      fontSize: 14,
      radius: 12,
      shadow: 60,
      lineNumbers: true,
      ligatures: true,
    },
    ...partial,
  };
}

export function makeTextElement(partial?: Partial<TextElement>): TextElement {
  return {
    id: elementId(),
    type: "text",
    x: 120,
    y: 40,
    z: 0,
    text: "Add a caption",
    fontSize: 28,
    color: "#ffffff",
    bold: true,
    ...partial,
  };
}

export function makeImageElement(url: string, partial?: Partial<ImageElement>): ImageElement {
  return {
    id: elementId(),
    type: "image",
    x: 160,
    y: 160,
    z: 0,
    url,
    width: 240,
    radius: 8,
    ...partial,
  };
}

export function makeArrowElement(partial?: Partial<ArrowElement>): ArrowElement {
  return {
    id: elementId(),
    type: "arrow",
    x: 200,
    y: 200,
    z: 0,
    dx: 140,
    dy: -60,
    color: "#f5a623",
    thickness: 3,
    curve: "straight",
    dash: "solid",
    startMarker: "none",
    endMarker: "arrow",
    ...partial,
  };
}

export function makeShapeElement(partial?: Partial<ShapeElement>): ShapeElement {
  return {
    id: elementId(),
    type: "shape",
    x: 180,
    y: 180,
    z: 0,
    kind: "rectangle",
    width: 200,
    height: 120,
    fill: "#f59e0b",
    stroke: "#00000000",
    strokeWidth: 0,
    radius: 8,
    ...partial,
  };
}

export function makeMermaidElement(partial?: Partial<MermaidElement>): MermaidElement {
  return {
    id: elementId(),
    type: "mermaid",
    x: 160,
    y: 140,
    z: 0,
    code: DEFAULT_MERMAID_CODE,
    width: 360,
    theme: "dark",
    ...partial,
  };
}

export function makeSlide(elements: SceneElement[] = [makeCodeElement()], background?: Background): Slide {
  return { id: slideId(), notes: "", elements, background: background ?? DEFAULT_DOC.background };
}

/**
 * Deterministic ids: DEFAULT_SCENE renders on both server and client before
 * hydration, so random ids here would cause hydration mismatches.
 */
export const DEFAULT_SCENE: SceneDoc = {
  schemaVersion: 3,
  canvas: {
    width: 960,
    height: 600,
    watermark: false,
  },
  slides: [
    {
      id: "s_default",
      notes: "",
      elements: [makeCodeElement({ id: "e_default_code" })],
      background: DEFAULT_DOC.background,
    },
  ],
};

/** Migrate a v1 single-card document into a v3 scene (one slide, one code element). */
export function migrateV1ToScene(doc: SnippetDoc): SceneDoc {
  return {
    schemaVersion: 3,
    canvas: {
      width: 960,
      height: 600,
      watermark: doc.watermark,
    },
    slides: [
      makeSlide(
        [
          makeCodeElement({
            x: 140,
            y: 100,
            snippet: {
              code: doc.code,
              language: doc.language,
              themeId: doc.themeId,
              title: doc.title,
              chrome: doc.chrome,
              fontSize: doc.fontSize,
              radius: doc.radius,
              shadow: doc.shadow,
              lineNumbers: doc.lineNumbers,
              ligatures: doc.ligatures,
            },
          }),
        ],
        doc.background,
      ),
    ],
  };
}

/**
 * Migrate a v2 scene (one background shared by the whole document, on
 * `canvas.background`) into v3 (each slide has its own background). Every
 * slide starts out with a copy of what was previously the single shared
 * background, so migrated documents render identically to before — nothing
 * visually changes until the user edits a slide's background individually.
 */
export function migrateV2ToV3(doc: {
  schemaVersion: 2;
  canvas: CanvasSpec & { background: Background };
  slides: Omit<Slide, "background">[];
}): SceneDoc {
  return {
    schemaVersion: 3,
    canvas: { width: doc.canvas.width, height: doc.canvas.height, watermark: doc.canvas.watermark },
    slides: doc.slides.map((slide) => ({ ...slide, background: doc.canvas.background })),
  };
}

/** Accepts a v1 doc, v2, or v3 scene (e.g. from JSON import) and returns a v3 scene, or null. */
export function coerceToScene(json: unknown): SceneDoc | null {
  if (!json || typeof json !== "object") return null;
  const v = (json as { schemaVersion?: number }).schemaVersion;
  if (v === 3) {
    const scene = json as SceneDoc;
    return Array.isArray(scene.slides) && scene.canvas ? scene : null;
  }
  if (v === 2) {
    try {
      const scene = json as Parameters<typeof migrateV2ToV3>[0];
      if (!Array.isArray(scene.slides) || !scene.canvas) return null;
      return migrateV2ToV3(scene);
    } catch {
      return null;
    }
  }
  if (v === 1) {
    try {
      return migrateV1ToScene(json as SnippetDoc);
    } catch {
      return null;
    }
  }
  return null;
}

/** Title shown in dashboards: first code element's title, else first text, else Untitled. */
export function sceneTitle(scene: SceneDoc): string {
  for (const slide of scene.slides) {
    for (const el of slide.elements) {
      if (el.type === "code" && el.snippet.title) return el.snippet.title;
    }
  }
  const t = scene.slides[0]?.elements.find((e) => e.type === "text") as TextElement | undefined;
  return t?.text.slice(0, 40) || "Untitled";
}

/** Filename-friendly label for a single element (used by "export selection"). */
export function elementTitle(el: SceneElement): string {
  switch (el.type) {
    case "code":
      return el.snippet.title || "snippet";
    case "text":
      return el.text.slice(0, 40) || "text";
    case "image":
      return "image";
    case "arrow":
      return "arrow";
    case "shape":
      return el.kind;
    case "mermaid":
      return "diagram";
  }
}
