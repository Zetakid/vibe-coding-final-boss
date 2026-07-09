"use client";

import { toCanvas } from "html-to-image";

import { planFrames } from "@/shared/lib/animation";
import { exportFilename } from "@/shared/lib/filename";
import { useAnimationStore } from "@/shared/stores/animation-store";
import type { GifFrameInput } from "./gif-frames";
import { encodeGifOffMainThread } from "./gif-worker-client";

/** Wait until the card reports it painted the latest code slice. */
function nextCardRender(timeoutMs = 400): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      window.removeEventListener("prismshot:card-rendered", onRendered);
      resolve();
    }, timeoutMs);
    const onRendered = () => {
      clearTimeout(timer);
      window.removeEventListener("prismshot:card-rendered", onRendered);
      resolve();
    };
    window.addEventListener("prismshot:card-rendered", onRendered);
  });
}

/**
 * Deterministic GIF of the typing animation: drives the animation store frame
 * by frame, waits for each Shiki repaint, captures the live card DOM, and
 * encodes with exact per-frame delays — timing is independent of machine speed.
 */
export async function exportGif(
  node: HTMLElement,
  code: string,
  title: string,
  cps: number,
  onProgress?: (fraction: number) => void,
): Promise<void> {
  const anim = useAnimationStore.getState();
  const total = Math.max(1, code.length);
  const { charSteps, delayMs, holdMs } = planFrames(total, cps);

  let width = 0;
  let height = 0;
  const frames: GifFrameInput[] = [];

  // Pass 1 (main thread, unavoidably — needs live DOM + Shiki repaint):
  // just capture each frame's raw pixels. No quantizing/encoding here, so
  // this loop stays fast and doesn't compete with the typing-animation
  // repaint it's driving.
  for (let i = 0; i < charSteps.length; i++) {
    anim.setProgress(charSteps[i]! / total);
    await nextCardRender();
    const canvas = await toCanvas(node, { pixelRatio: 1, cacheBust: false });
    // Lock dimensions to the first frame so mid-animation reflow can't corrupt the GIF.
    if (i === 0) {
      width = canvas.width;
      height = canvas.height;
    }
    const frame = document.createElement("canvas");
    frame.width = width;
    frame.height = height;
    const ctx = frame.getContext("2d")!;
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, width, height);
    ctx.drawImage(canvas, 0, 0);
    const { data } = ctx.getImageData(0, 0, width, height);
    const isLast = i === charSteps.length - 1;
    frames.push({ data, delay: isLast ? holdMs : delayMs });
    onProgress?.(((i + 1) / charSteps.length) * 0.7); // capture is ~70% of the visible progress
  }

  // Pass 2: palette quantization + LZW encoding, off the main thread.
  const bytes = await encodeGifOffMainThread(frames, width, height);
  onProgress?.(1);
  // Copy into a fresh ArrayBuffer-backed view (TS 5.7 BlobPart strictness).
  const blob = new Blob([new Uint8Array(bytes)], { type: "image/gif" });
  const link = document.createElement("a");
  link.download = exportFilename(title, "gif");
  link.href = URL.createObjectURL(blob);
  link.click();
  URL.revokeObjectURL(link.href);
}
