import { encodeGif, type GifFrameInput } from "./gif-frames";

/**
 * Encodes captured frames into GIF bytes off the main thread when Workers
 * are available (every evergreen browser), falling back to encoding
 * synchronously in place otherwise so the export still completes.
 */
export function encodeGifOffMainThread(
  frames: GifFrameInput[],
  width: number,
  height: number,
): Promise<Uint8Array> {
  if (typeof Worker === "undefined") {
    return Promise.resolve(encodeGif(frames, width, height));
  }

  return new Promise((resolve, reject) => {
    const worker = new Worker(new URL("./gif-encode.worker.ts", import.meta.url));
    worker.onmessage = (e: MessageEvent<Uint8Array>) => {
      resolve(e.data);
      worker.terminate();
    };
    worker.onerror = (err) => {
      reject(err instanceof ErrorEvent ? err.error ?? new Error(err.message) : err);
      worker.terminate();
    };
    // Transfer each frame's buffer instead of copying — frames can be large
    // (one per animation step, full canvas resolution) and this is a
    // one-way handoff, so a zero-copy transfer is both faster and safe.
    const transfer = frames.map((f) => f.data.buffer);
    worker.postMessage({ frames, width, height }, transfer);
  });
}
