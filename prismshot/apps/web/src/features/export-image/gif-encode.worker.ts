import { encodeGif, type GifFrameInput } from "./gif-frames";

export interface GifEncodeRequest {
  frames: GifFrameInput[];
  width: number;
  height: number;
}

// Runs entirely off the main thread: receives the raw captured frames,
// does the CPU-heavy palette quantization + LZW encoding here, and
// transfers the finished bytes back so the UI stays responsive while a
// GIF export is running.
//
// Typed loosely against the ambient `dom` lib (rather than pulling in the
// `webworker` lib, which would clash with the rest of this project's
// browser-only tsconfig) — this file only ever runs inside an actual
// Worker context at runtime, where `self` really is a DedicatedWorkerGlobalScope.
const ctx = self as unknown as {
  onmessage: ((e: MessageEvent<GifEncodeRequest>) => void) | null;
  postMessage: (message: Uint8Array, options?: { transfer: Transferable[] }) => void;
};

ctx.onmessage = (e) => {
  const { frames, width, height } = e.data;
  const bytes = encodeGif(frames, width, height);
  ctx.postMessage(bytes, { transfer: [bytes.buffer] });
};
