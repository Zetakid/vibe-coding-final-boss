import { canvasToBlob } from "./image";

// A canvas whose alpha channel is the mask: opaque = keep, transparent = remove.
export function maskCanvasFromAlpha(data: Uint8Array, w: number, h: number): HTMLCanvasElement {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(w, h);
  for (let i = 0; i < w * h; i++) img.data[i * 4 + 3] = data[i];
  ctx.putImageData(img, 0, 0);
  return c;
}

export type Composed = {
  cutout: Blob; // the kept pixels, trimmed to the subject
  maskPng: Blob; // the mask at the original size, so it can be refined again
  cropX: number; // where the trimmed cutout sits inside the original (original px)
  cropY: number;
  cw: number;
  ch: number;
};

// Applies the mask to the original photo and trims to what is left. Returns null if nothing is kept.
export async function composeCutout(orig: CanvasImageSource, w: number, h: number, mask: CanvasImageSource): Promise<Composed | null> {
  const full = document.createElement("canvas");
  full.width = w;
  full.height = h;
  const ctx = full.getContext("2d")!;
  ctx.drawImage(orig, 0, 0, w, h);
  ctx.globalCompositeOperation = "destination-in";
  ctx.drawImage(mask, 0, 0, w, h);

  const px = ctx.getImageData(0, 0, w, h).data;
  let minX = w, minY = h, maxX = -1, maxY = -1;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (px[(y * w + x) * 4 + 3] > 24) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  if (maxX < 0) return null;

  const cw = maxX - minX + 1;
  const ch = maxY - minY + 1;
  const out = document.createElement("canvas");
  out.width = cw;
  out.height = ch;
  out.getContext("2d")!.drawImage(full, minX, minY, cw, ch, 0, 0, cw, ch);

  const maskOut = document.createElement("canvas");
  maskOut.width = w;
  maskOut.height = h;
  maskOut.getContext("2d")!.drawImage(mask, 0, 0, w, h);

  return { cutout: await canvasToBlob(out, 0.92), maskPng: await canvasToBlob(maskOut, 1, "image/png"), cropX: minX, cropY: minY, cw, ch };
}
