// Sticker outline: dilate the cutout's silhouette and flood it with one colour.
// Returns a canvas padded by the outline radius on every side.
export function makeOutline(img: HTMLImageElement | HTMLCanvasElement, color: string, radiusImgPx: number): HTMLCanvasElement {
  const iw = img instanceof HTMLImageElement ? img.naturalWidth : img.width;
  const ih = img instanceof HTMLImageElement ? img.naturalHeight : img.height;
  const s = Math.min(1, 900 / Math.max(iw, ih));
  const r = Math.max(1, Math.round(radiusImgPx * s));
  const w = Math.max(1, Math.round(iw * s));
  const h = Math.max(1, Math.round(ih * s));

  const c = document.createElement("canvas");
  c.width = w + 2 * r;
  c.height = h + 2 * r;
  const ctx = c.getContext("2d")!;

  // Stamp the image around a few rings; the union of stamps is the grown silhouette.
  const steps = Math.min(56, Math.max(24, Math.round(r * 1.4)));
  for (const ring of [r, r * 0.66, r * 0.33]) {
    for (let i = 0; i < steps; i++) {
      const a = (i / steps) * Math.PI * 2;
      ctx.drawImage(img, r + Math.cos(a) * ring, r + Math.sin(a) * ring, w, h);
    }
  }
  ctx.globalCompositeOperation = "source-in";
  ctx.fillStyle = color;
  ctx.fillRect(0, 0, c.width, c.height);
  return c;
}
