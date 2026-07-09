"use client";

import { toPng } from "html-to-image";
import * as React from "react";
import { createRoot } from "react-dom/client";

import { exportFilename } from "@/shared/lib/filename";
import { useEditorStore } from "@/shared/stores/editor-store";
import { SlideCanvas } from "@/widgets/editor-canvas";

/** Standard screen DPI used to convert the canvas's pixel dimensions into the inches PowerPoint expects. */
const PPTX_DPI = 96;

/** Two paint ticks plus a short settle so Shiki's async highlighting finishes before we rasterize. */
function waitForPaint(ms = 300): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(() => setTimeout(resolve, ms)));
  });
}

/**
 * Exports every slide as a PowerPoint deck (.pptx), one slide per image.
 * Renders each slide off-screen at its natural canvas size with the same
 * `SlideCanvas` used on the editor stage, rasterizes it through the same
 * html-to-image pipeline as PNG export (respecting `data-no-export` overlays),
 * then places each frame full-bleed on its own pptx slide sized to match.
 *
 * Added alongside the existing GIF export rather than replacing it — GIF
 * captures the typing animation of one code element, PPTX captures the whole
 * multi-slide deck as static, editable-in-PowerPoint slides.
 */
export async function exportPptx(title: string, onProgress?: (fraction: number) => void): Promise<void> {
  const { doc } = useEditorStore.getState();
  const { canvas, slides } = doc;

  const host = document.createElement("div");
  host.style.position = "fixed";
  host.style.left = "-99999px";
  host.style.top = "0";
  host.style.pointerEvents = "none";
  document.body.appendChild(host);
  const root = createRoot(host);

  const images: string[] = [];
  try {
    for (let i = 0; i < slides.length; i++) {
      const slide = slides[i]!;
      const frameRef = React.createRef<HTMLDivElement>();
      root.render(<SlideCanvas slide={slide} interactive={false} frameRef={frameRef} />);
      await waitForPaint();
      const node = frameRef.current;
      if (node) {
        const png = await toPng(node, {
          pixelRatio: 2,
          cacheBust: true,
          filter: (el) => !(el as HTMLElement).dataset?.noExport,
          width: canvas.width,
          height: canvas.height,
        });
        images.push(png);
      }
      onProgress?.((i + 1) / slides.length);
    }
  } finally {
    root.unmount();
    host.remove();
  }

  const { default: PptxGenJS } = await import("pptxgenjs");
  const pptx = new PptxGenJS();
  const widthIn = Math.max(1, canvas.width / PPTX_DPI);
  const heightIn = Math.max(1, canvas.height / PPTX_DPI);
  pptx.defineLayout({ name: "PRISMSHOT", width: widthIn, height: heightIn });
  pptx.layout = "PRISMSHOT";

  images.forEach((image, i) => {
    const s = pptx.addSlide();
    s.addImage({ data: image, x: 0, y: 0, w: widthIn, h: heightIn });
    const notes = slides[i]?.notes;
    if (notes) s.addNotes(notes);
  });

  await pptx.writeFile({ fileName: exportFilename(title, "pptx") });
}
