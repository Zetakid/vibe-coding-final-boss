import type { Frame, ImageLayer } from "./types";

export const FRAMES: { id: Frame | null; label: string }[] = [
  { id: null, label: "Original" },
  { id: "rounded", label: "Rounded" },
  { id: "square", label: "Square" },
  { id: "circle", label: "Circle" },
  { id: "heart", label: "Heart" },
  { id: "star", label: "Star" },
  { id: "hexagon", label: "Hexagon" },
];

const polygon = (ctx: CanvasRenderingContext2D, pts: [number, number][]) => {
  pts.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
};

// Draws the outline of a frame inside a w x h box.
export function framePath(ctx: CanvasRenderingContext2D, frame: Frame, w: number, h: number, radius: number) {
  ctx.beginPath();
  switch (frame) {
    case "rounded": {
      const r = Math.max(0, Math.min(radius, w / 2, h / 2));
      ctx.moveTo(r, 0);
      ctx.arcTo(w, 0, w, h, r);
      ctx.arcTo(w, h, 0, h, r);
      ctx.arcTo(0, h, 0, 0, r);
      ctx.arcTo(0, 0, w, 0, r);
      ctx.closePath();
      return;
    }
    case "square":
      ctx.rect(0, 0, w, h);
      return;
    case "circle":
      ctx.ellipse(w / 2, h / 2, w / 2, h / 2, 0, 0, Math.PI * 2);
      return;
    case "heart":
      ctx.moveTo(w * 0.5, h * 0.94);
      ctx.bezierCurveTo(w * 0.04, h * 0.6, -w * 0.02, h * 0.2, w * 0.26, h * 0.1);
      ctx.bezierCurveTo(w * 0.4, h * 0.05, w * 0.5, h * 0.16, w * 0.5, h * 0.27);
      ctx.bezierCurveTo(w * 0.5, h * 0.16, w * 0.6, h * 0.05, w * 0.74, h * 0.1);
      ctx.bezierCurveTo(w * 1.02, h * 0.2, w * 0.96, h * 0.6, w * 0.5, h * 0.94);
      ctx.closePath();
      return;
    case "star": {
      const pts: [number, number][] = [];
      for (let i = 0; i < 10; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 5;
        const k = i % 2 ? 0.42 : 1;
        pts.push([w / 2 + Math.cos(a) * (w / 2) * k, h / 2 + Math.sin(a) * (h / 2) * k]);
      }
      polygon(ctx, pts);
      return;
    }
    case "hexagon": {
      const pts: [number, number][] = [];
      for (let i = 0; i < 6; i++) {
        const a = -Math.PI / 2 + (i * Math.PI) / 3;
        pts.push([w / 2 + Math.cos(a) * (w / 2), h / 2 + Math.sin(a) * (h / 2)]);
      }
      polygon(ctx, pts);
      return;
    }
  }
}

// The photo cropped to fill the frame (centre crop, like object-fit: cover), as a canvas.
export function renderFramed(img: HTMLImageElement, frame: Frame, w: number, h: number, radius: number): HTMLCanvasElement {
  const k = Math.min(1.5, 1200 / Math.max(w, h));
  const c = document.createElement("canvas");
  c.width = Math.max(1, Math.round(w * k));
  c.height = Math.max(1, Math.round(h * k));
  const ctx = c.getContext("2d")!;
  ctx.scale(k, k);
  framePath(ctx, frame, w, h, radius);
  ctx.clip();

  const ir = img.naturalWidth / img.naturalHeight;
  const br = w / h;
  const sw = ir > br ? img.naturalHeight * br : img.naturalWidth;
  const sh = ir > br ? img.naturalHeight : img.naturalWidth / br;
  ctx.drawImage(img, (img.naturalWidth - sw) / 2, (img.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h);
  return c;
}

// Layer changes for picking a frame: shapes with a fixed look become square (same area, same centre);
// "Original" restores the photo's own proportions.
export function frameGeometry(l: ImageLayer, frame: Frame | null): Record<string, unknown> {
  const cx = l.x + l.width / 2;
  const cy = l.y + l.height / 2;
  let w = l.width;
  let h = l.height;
  if (frame === null) h = Math.round((w * l.naturalHeight) / l.naturalWidth);
  else if (frame !== "rounded") w = h = Math.round(Math.sqrt(l.width * l.height));
  return { frame, radius: l.radius ?? 60, width: w, height: h, x: Math.round(cx - w / 2), y: Math.round(cy - h / 2) };
}
