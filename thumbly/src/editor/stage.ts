import type Konva from "konva";
import { loadImage } from "./image";
import { CANVAS, GRID_CROP } from "./reels";

// The mounted Konva stage, so export can reach it from anywhere (type-only import keeps Konva client-side).
let stage: Konva.Stage | null = null;
export const setStage = (s: Konva.Stage | null) => {
  stage = s;
};

const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "cover";

export type ExportOpts = { format: "png" | "jpg"; crop34: boolean; name: string };

// Renders the cover at its logical 1080x1920 (independent of on-screen zoom), then restores the view.
function renderDataUrl({ format = "png", crop34 = false, pixelRatio = 1 }: { format?: "png" | "jpg"; crop34?: boolean; pixelRatio?: number }): string | null {
  if (!stage) return null;
  const prev = { w: stage.width(), h: stage.height(), sx: stage.scaleX(), sy: stage.scaleY() };
  const transformers = stage.find("Transformer");
  transformers.forEach((t) => t.hide());
  stage.width(CANVAS.w);
  stage.height(CANVAS.h);
  stage.scale({ x: 1, y: 1 });
  stage.draw();

  const rect = crop34
    ? { x: 0, y: GRID_CROP.y, width: CANVAS.w, height: GRID_CROP.h }
    : { x: 0, y: 0, width: CANVAS.w, height: CANVAS.h };
  const url = stage.toDataURL({ ...rect, pixelRatio, mimeType: format === "jpg" ? "image/jpeg" : "image/png", quality: 0.92 });

  stage.width(prev.w);
  stage.height(prev.h);
  stage.scale({ x: prev.sx, y: prev.sy });
  transformers.forEach((t) => t.show());
  stage.draw();
  return url;
}

export function downloadUrl(url: string, filename: string) {
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
}

export function exportCover({ format, crop34, name }: ExportOpts): boolean {
  const url = renderDataUrl({ format, crop34 });
  if (!url) return false;
  downloadUrl(url, `${slug(name)}${crop34 ? "-3x4" : ""}.${format}`);
  return true;
}

export const fileSlug = slug;

export type LayerRender = {
  id: string;
  format: "png" | "jpg" | "webp";
  longEdge: number | null; // output size of the longest side in px; null = the photo's own resolution
  native: number; // pixel ratio used for "own resolution"
  pad: number; // extra room around the layer, e.g. a sticker outline that sits outside its box
};

// Renders one layer on its own: no background, no other layers, trimmed to its bounds, transparent where empty.
export async function renderLayer({ id, format, longEdge, native, pad }: LayerRender): Promise<string | null> {
  if (!stage) return null;
  const node = stage.findOne((n: Konva.Node) => n.id() === id);
  const main = stage.getLayers()[0];
  if (!node || !main) return null;

  const prev = { w: stage.width(), h: stage.height(), sx: stage.scaleX(), sy: stage.scaleY() };
  const transformers = stage.find("Transformer");
  transformers.forEach((t) => t.hide());
  stage.width(CANVAS.w);
  stage.height(CANVAS.h);
  stage.scale({ x: 1, y: 1 });
  const hidden: Konva.Node[] = [];
  main.getChildren().forEach((c) => {
    if (c !== node && c.visible()) {
      c.visible(false);
      hidden.push(c);
    }
  });
  const wasVisible = node.visible();
  node.visible(true);
  stage.draw();

  const r = node.getClientRect({ relativeTo: stage });
  const w = r.width + 2 * pad;
  const h = r.height + 2 * pad;
  const url = stage.toDataURL({
    x: r.x - pad, y: r.y - pad, width: w, height: h,
    pixelRatio: longEdge ? (longEdge + 0.01) / Math.max(w, h) : native, // the tiny nudge avoids rounding down to 511
    mimeType: "image/png",
  });

  node.visible(wasVisible);
  hidden.forEach((c) => c.visible(true));
  stage.width(prev.w);
  stage.height(prev.h);
  stage.scale({ x: prev.sx, y: prev.sy });
  transformers.forEach((t) => t.show());
  stage.draw();

  if (format === "png") return url;
  // JPG has no transparency, so corners become white; WebP keeps them.
  const img = await loadImage(url);
  const c = document.createElement("canvas");
  c.width = img.naturalWidth;
  c.height = img.naturalHeight;
  const ctx = c.getContext("2d")!;
  if (format === "jpg") {
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, c.width, c.height);
  }
  ctx.drawImage(img, 0, 0);
  return c.toDataURL(format === "jpg" ? "image/jpeg" : "image/webp", 0.92);
}

// A clean, handle-free image of the cover for the preview screen.
export const previewImage = (crop34: boolean) => renderDataUrl({ crop34, pixelRatio: crop34 ? 0.45 : 0.6 });
