import type { Background, ChromeStyle } from "@/entities/snippet";
import type { HighlightKeyframe, RevealMode } from "@/shared/lib/animation";

/** Fixed-size artboard that elements live on. Background is per-slide (see `Slide`), not here. */
export interface CanvasSpec {
  width: number;
  height: number;
  watermark: boolean;
}

/** Styling + content of a code element (frame background lives on the canvas). */
export interface CodeSnippetStyle {
  code: string;
  language: string;
  themeId: string;
  title: string;
  chrome: ChromeStyle;
  fontSize: number;
  radius: number;
  shadow: number;
  lineNumbers: boolean;
  ligatures: boolean;
}

interface BaseElement {
  id: string;
  x: number;
  y: number;
  z: number;
  /** Degrees, clockwise. Optional — defaults to 0 (pre-transform-box documents). */
  rotation?: number;
  /** Uniform scale factor from the element's own center. Optional — defaults to 1. */
  scale?: number;
}

export interface CodeElement extends BaseElement {
  type: "code";
  snippet: CodeSnippetStyle;
}

export interface TextElement extends BaseElement {
  type: "text";
  text: string;
  fontSize: number;
  color: string;
  bold: boolean;
}

export interface ImageElement extends BaseElement {
  type: "image";
  url: string;
  width: number;
  radius: number;
}

export type ArrowCurve = "straight" | "curved";
export type ArrowDash = "solid" | "dashed" | "dotted";
export type ArrowMarker = "none" | "arrow" | "dot" | "square";

export interface ArrowElement extends BaseElement {
  type: "arrow";
  /** vector from (x, y) to the arrow head */
  dx: number;
  dy: number;
  color: string;
  thickness: number;
  /** Optional — defaults to "straight" when absent (pre-arrow-parity documents). */
  curve?: ArrowCurve;
  /**
   * Cubic-bezier control points, each stored as an (x, y) offset from its
   * OWN endpoint — `c1` from the start point (x, y), `c2` from the end point
   * (x + dx, y + dy) — set by dragging the two independent on-canvas bend
   * handles (one per end), matching Snappify/Illustrator-style curve
   * editing. Storing them as offsets-from-their-own-endpoint (rather than
   * absolute positions) means moving an endpoint carries its handle along
   * with it, preserving the curve's shape at that end.
   * Undefined while `curve === "curved"` falls back to the point sitting
   * exactly on the straight segment (a "no bend yet" default), so an
   * untouched handle renders in a sensible place instead of jumping.
   */
  c1?: { x: number; y: number };
  c2?: { x: number; y: number };
  /** Optional — defaults to "solid" when absent. */
  dash?: ArrowDash;
  /** Optional — defaults to "none" when absent. */
  startMarker?: ArrowMarker;
  /** Optional — defaults to "arrow" when absent (matches the original fixed arrowhead). */
  endMarker?: ArrowMarker;
}

export type ShapeKind = "rectangle" | "ellipse" | "line";

export interface ShapeElement extends BaseElement {
  type: "shape";
  kind: ShapeKind;
  width: number;
  height: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  /** Corner radius — rectangles only. */
  radius: number;
}

/**
 * Mermaid's own theme names, narrowed to the two that read well against a
 * single-color slide background: "default" (dark text/lines, for light
 * backgrounds) and "dark" (light text/lines, for dark backgrounds). Mermaid
 * has more built-in themes ("forest", "neutral", ...) but they're tuned for
 * a white page background, not an arbitrary gradient/mesh slide.
 */
export type MermaidTheme = "default" | "dark";

export interface MermaidElement extends BaseElement {
  type: "mermaid";
  /** Mermaid diagram source — flowchart/sequence/class/state/etc syntax. */
  code: string;
  /** Rendered width in canvas pixels — height follows the diagram's own aspect ratio once rendered. */
  width: number;
  theme: MermaidTheme;
}

export type SceneElement = CodeElement | TextElement | ImageElement | ArrowElement | ShapeElement | MermaidElement;

export interface Slide {
  id: string;
  notes: string;
  elements: SceneElement[];
  /** Each slide has its own background — set on `addSlide` (copied from the
   * previously active slide) and editable independently per slide. */
  background: Background;
  /** Optional — defaults to "char" when absent (pre-5d documents). */
  revealMode?: RevealMode;
  /** Optional — defaults to [] when absent (pre-5d documents). Sorted by `at`. */
  highlights?: HighlightKeyframe[];
}

/** Document v3: a scene of slides, each holding freely-positioned elements and its own background. */
export interface SceneDoc {
  schemaVersion: 3;
  canvas: CanvasSpec;
  slides: Slide[];
}
