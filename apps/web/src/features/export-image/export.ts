"use client";

import { toBlob, toPng, toSvg } from "html-to-image";

import { exportFilename } from "@/shared/lib/filename";

export interface ExportOptions {
  scale: 1 | 2 | 3;
  transparent?: boolean;
}

const captureOptions = (node: HTMLElement, { scale, transparent }: ExportOptions) => ({
  pixelRatio: scale,
  cacheBust: true,
  ...(transparent ? { style: { background: "none" } as Partial<CSSStyleDeclaration> } : {}),
  filter: (el: HTMLElement) => !el.dataset?.noExport,
  width: node.offsetWidth,
  height: node.offsetHeight,
});

export async function downloadPng(
  node: HTMLElement,
  title: string,
  options: ExportOptions,
): Promise<void> {
  const dataUrl = await toPng(node, captureOptions(node, options));
  const link = document.createElement("a");
  link.download = exportFilename(title, "png");
  link.href = dataUrl;
  link.click();
}

export async function downloadSvg(node: HTMLElement, title: string): Promise<void> {
  const dataUrl = await toSvg(node, captureOptions(node, { scale: 1 }));
  const link = document.createElement("a");
  link.download = exportFilename(title, "svg");
  link.href = dataUrl;
  link.click();
}

export async function copyPngToClipboard(node: HTMLElement, options: ExportOptions): Promise<void> {
  const blob = await toBlob(node, captureOptions(node, options));
  if (!blob) throw new Error("Failed to render image");
  await navigator.clipboard.write([new ClipboardItem({ "image/png": blob })]);
}
