export type Bg =
  | { kind: "solid"; color: string }
  | { kind: "gradient"; stops: string[]; angle: number }
  | {
      kind: "image";
      src: string;
      nw: number; // natural size, for cover/contain maths
      nh: number;
      fit: "cover" | "contain";
      blur: number; // 0-40 logical px
      dim: number; // 0-0.8, darkens the image so text stays readable
      avg: string; // average colour, used by the readability check
    };

export type ImageBg = Extract<Bg, { kind: "image" }>;
export type Outline = { color: string; width: number };
export type Frame = "rounded" | "square" | "circle" | "heart" | "star" | "hexagon";

export type Shadow = { color: string; blur: number; x: number; y: number };

type Base = {
  id: string;
  name: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  opacity: number;
  visible: boolean;
  locked: boolean;
};

export type TextLayer = Base & {
  type: "text";
  text: string;
  fontFamily: string;
  weight: number;
  italic: boolean;
  fontSize: number;
  fill: string;
  stroke: string;
  strokeWidth: number;
  shadow: Shadow | null;
  align: "left" | "center" | "right";
  lineHeight: number;
  letterSpacing: number;
  uppercase: boolean;
};

export type ShapeLayer = Base & {
  type: "shape";
  shape: "rect" | "ellipse";
  fill: string;
  stroke: string;
  strokeWidth: number;
  radius: number;
};

export type ImageLayer = Base & {
  type: "image";
  src: string;
  naturalWidth: number;
  naturalHeight: number;
  cutout?: boolean; // background already removed
  outline?: Outline | null; // sticker outline
  // Kept so a cutout can be refined later: the untouched original, the keep/remove mask (alpha PNG at original size),
  // and which part of the original the current trimmed image shows.
  orig?: { src: string; w: number; h: number };
  frame?: Frame | null; // crop the photo to a shape
  radius?: number; // corner radius for the rounded frame
  mask?: string;
  crop?: { x: number; y: number; w: number; h: number };
};

export type Layer = TextLayer | ShapeLayer | ImageLayer;

export type Project = {
  id: string;
  name: string;
  bg: Bg;
  layers: Layer[]; // z-order: index 0 is the bottom
  updatedAt: number;
  version: 1;
};

export type Op =
  | { op: "addLayer"; layer: Layer; index?: number }
  | { op: "updateLayer"; id: string; patch: Record<string, unknown> }
  | { op: "removeLayer"; id: string }
  | { op: "reorder"; id: string; to: "up" | "down" | "front" | "back" | number }
  | { op: "duplicateLayer"; id: string; newId: string }
  | { op: "setBackground"; bg: Bg }
  | { op: "rename"; name: string }
  | { op: "replaceProject"; project: Project };
