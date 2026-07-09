import { applyPalette, GIFEncoder, quantize } from "gifenc";

export interface GifFrameInput {
  /** Raw RGBA pixel data for one frame, from `CanvasRenderingContext2D#getImageData`. */
  data: Uint8ClampedArray;
  /** Frame duration in ms (GIF timing is in 1/100s ticks; gifenc handles the conversion). */
  delay: number;
}

/**
 * Palette-quantizes and LZW-encodes a sequence of raw RGBA frames into GIF
 * bytes. Pure CPU work with no DOM dependency — safe to run either on the
 * main thread (fallback) or inside a Web Worker (the normal path, see
 * `gif-worker-client.ts`), since quantizing + indexing every pixel of every
 * frame is the expensive part of a GIF export and shouldn't block the UI.
 */
export function encodeGif(frames: GifFrameInput[], width: number, height: number): Uint8Array {
  const gif = GIFEncoder();
  for (const frame of frames) {
    const palette = quantize(frame.data, 256);
    const index = applyPalette(frame.data, palette);
    gif.writeFrame(index, width, height, { palette, delay: frame.delay });
  }
  gif.finish();
  return gif.bytes();
}
