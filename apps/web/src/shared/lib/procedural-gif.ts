/**
 * Bundled GIF pack — small, original, procedurally-drawn animations rather
 * than sourced third-party GIF files (avoids licensing/copyright risk from
 * bundling real-world binary GIF content). Frames are drawn on a canvas with
 * plain 2D primitives and encoded client-side with the same `gifenc` library
 * already used by the GIF export feature.
 *
 * The per-frame math is pure and exported separately so it's unit-testable
 * without a DOM/canvas.
 */
export type GifKind = "pulse" | "spin" | "bounce" | "sparkle";

export interface GifDef {
  id: GifKind;
  label: string;
}

export const GIF_PACK: GifDef[] = [
  { id: "pulse", label: "Pulse dot" },
  { id: "spin", label: "Spinner" },
  { id: "bounce", label: "Bounce ball" },
  { id: "sparkle", label: "Sparkle" },
];

export const GIF_FRAMES = 16;
export const GIF_DELAY_MS = 60;

/** Radius of a breathing circle — one full sine cycle across the loop. */
export function pulseRadius(frame: number, frames: number, min: number, max: number): number {
  const t = (frame / frames) * Math.PI * 2;
  return min + ((Math.sin(t) + 1) / 2) * (max - min);
}

/** Degrees of rotation for a spinner arc — a full 360° sweep across the loop. */
export function spinAngle(frame: number, frames: number): number {
  return (frame / frames) * 360;
}

/** Vertical offset (0..travel) for a bouncing ball — up and back down each loop. */
export function bounceY(frame: number, frames: number, travel: number): number {
  const t = (frame / frames) * Math.PI * 2;
  return Math.abs(Math.sin(t)) * travel;
}

/** Twinkle scale (0..1) for the i-th sparkle point, phase-offset from its neighbors. */
export function sparkleScale(frame: number, frames: number, index: number, count: number): number {
  const t = (frame / frames + index / count) % 1;
  return Math.max(0, Math.sin(t * Math.PI));
}

function drawFrame(ctx: CanvasRenderingContext2D, kind: GifKind, frame: number, frames: number, size: number) {
  ctx.fillStyle = "#ffffff";
  ctx.fillRect(0, 0, size, size);
  const cx = size / 2;
  const cy = size / 2;

  switch (kind) {
    case "pulse": {
      const r = pulseRadius(frame, frames, size * 0.15, size * 0.4);
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#f5a623";
      ctx.fill();
      break;
    }
    case "spin": {
      const angle = (spinAngle(frame, frames) * Math.PI) / 180;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angle);
      ctx.strokeStyle = "#6366f1";
      ctx.lineWidth = size * 0.08;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(0, 0, size * 0.3, 0, Math.PI * 1.5);
      ctx.stroke();
      ctx.restore();
      break;
    }
    case "bounce": {
      const travel = size * 0.5;
      const y = size * 0.8 - bounceY(frame, frames, travel);
      ctx.beginPath();
      ctx.arc(cx, y, size * 0.15, 0, Math.PI * 2);
      ctx.fillStyle = "#22c55e";
      ctx.fill();
      break;
    }
    case "sparkle": {
      const count = 5;
      for (let i = 0; i < count; i++) {
        const s = sparkleScale(frame, frames, i, count);
        const angle = (i / count) * Math.PI * 2;
        const x = cx + Math.cos(angle) * size * 0.3;
        const y = cy + Math.sin(angle) * size * 0.3;
        ctx.beginPath();
        ctx.arc(x, y, size * 0.08 * s, 0, Math.PI * 2);
        ctx.fillStyle = "#eab308";
        ctx.fill();
      }
      break;
    }
  }
}

const cache = new Map<GifKind, string>();

/** Renders and encodes a procedural GIF as a data URI, cached per kind for the session. */
export async function generateProceduralGif(kind: GifKind, size = 120): Promise<string> {
  const cached = cache.get(kind);
  if (cached) return cached;

  const { applyPalette, GIFEncoder, quantize } = await import("gifenc");
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d")!;
  const gif = GIFEncoder();

  for (let f = 0; f < GIF_FRAMES; f++) {
    drawFrame(ctx, kind, f, GIF_FRAMES, size);
    const { data } = ctx.getImageData(0, 0, size, size);
    const palette = quantize(data, 256);
    const index = applyPalette(data, palette);
    gif.writeFrame(index, size, size, { palette, delay: GIF_DELAY_MS });
  }
  gif.finish();

  const bytes = gif.bytes();
  let binary = "";
  for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]!);
  const dataUri = `data:image/gif;base64,${btoa(binary)}`;
  cache.set(kind, dataUri);
  return dataUri;
}
