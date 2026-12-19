import { nanoid } from "nanoid";
import { CANVAS } from "./reels";
import { TEXT_PRESETS } from "./presets";
import type { ImageLayer, ShapeLayer, TextLayer } from "./types";

const id = () => nanoid(8);

const base = (name: string) => ({
  id: id(),
  name,
  x: 0,
  y: 0,
  width: 400,
  height: 400,
  rotation: 0,
  opacity: 1,
  visible: true,
  locked: false,
});

export function textLayer(o: Partial<TextLayer> & { text: string }): TextLayer {
  const slab = TEXT_PRESETS[0].patch;
  return {
    ...base(o.name ?? "Text"),
    x: 80,
    y: 640,
    width: 920,
    height: 0,
    type: "text",
    fontSize: 220,
    align: "center",
    ...slab,
    ...o,
  } as TextLayer;
}

export function shapeLayer(o: Partial<ShapeLayer> = {}): ShapeLayer {
  return {
    ...base(o.shape === "ellipse" ? "Circle" : "Box"),
    type: "shape",
    shape: "rect",
    fill: "#FFD83D",
    stroke: "#111111",
    strokeWidth: 8,
    radius: 40,
    ...o,
  };
}

export function imageLayer(src: string, naturalWidth: number, naturalHeight: number): ImageLayer {
  const width = Math.min(940, Math.round(naturalWidth));
  const height = Math.round((width * naturalHeight) / naturalWidth);
  return {
    ...base("Photo"),
    type: "image",
    src,
    naturalWidth,
    naturalHeight,
    cutout: false,
    outline: null,
    width,
    height,
    x: Math.round((CANVAS.w - width) / 2),
    y: Math.round((CANVAS.h - height) / 2),
  };
}

export const newId = id;
