"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@prismshot/ui";
import { Check, ChevronDown, Clipboard, Crop, Download, Presentation } from "lucide-react";
import * as React from "react";

import { elementTitle, sceneTitle } from "@/entities/scene";
import {
  activeSlide as selectActiveSlide,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";
import { copyPngToClipboard, downloadPng, downloadSvg, type ExportOptions } from "./export";
import { exportPptx } from "./export-pptx";

export interface ExportMenuProps {
  /** The whole-canvas export target — owned by the page (app layer). */
  getNode: () => HTMLElement | null;
  /** Looks up a single element's rendered DOM node by id, for "export selection". */
  getSelectedNode: (id: string) => HTMLElement | null;
}

export function ExportMenu({ getNode, getSelectedNode }: ExportMenuProps) {
  const title = useEditorStore((s) => sceneTitle(s.doc));
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const selectedIds = useUiStore((s) => s.selectedIds);
  const selectedId = useUiStore(primarySelectedId);
  const [status, setStatus] = React.useState<"idle" | "busy" | "done">("idle");

  const slide = selectActiveSlide({ doc, activeSlideId });
  const singleSelected = selectedIds.length === 1 ? slide.elements.find((e) => e.id === selectedId) : undefined;

  const run = async (
    fn: (node: HTMLElement) => Promise<void>,
    nodeGetter: () => HTMLElement | null = getNode,
  ) => {
    const node = nodeGetter();
    if (!node || status === "busy") return;
    setStatus("busy");
    try {
      await fn(node);
      setStatus("done");
      setTimeout(() => setStatus("idle"), 1500);
    } catch (err) {
      console.error("Export failed", err);
      setStatus("idle");
    }
  };

  const download = (options: ExportOptions) => run((node) => downloadPng(node, title, options));
  const copy = () => run((node) => copyPngToClipboard(node, { scale: 2 }));

  const downloadSelection = (options: ExportOptions) => {
    if (!singleSelected) return;
    run(
      (node) => downloadPng(node, elementTitle(singleSelected), options),
      () => getSelectedNode(singleSelected.id),
    );
  };
  const downloadSelectionSvg = () => {
    if (!singleSelected) return;
    run(
      (node) => downloadSvg(node, elementTitle(singleSelected)),
      () => getSelectedNode(singleSelected.id),
    );
  };

  const downloadDeckPptx = async () => {
    if (status === "busy") return;
    setStatus("busy");
    try {
      await exportPptx(title);
      setStatus("done");
      setTimeout(() => setStatus("idle"), 1500);
    } catch (err) {
      console.error("PPTX export failed", err);
      setStatus("idle");
    }
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button variant="prism" size="sm" disabled={status === "busy"}>
          {status === "done" ? <Check /> : <Download />}
          {status === "busy" ? "Rendering…" : "Export"}
          <ChevronDown />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end">
        <DropdownMenuLabel>Download PNG</DropdownMenuLabel>
        <DropdownMenuItem onClick={() => download({ scale: 1 })}>1x</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download({ scale: 2 })}>2x — Retina</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download({ scale: 3 })}>3x</DropdownMenuItem>
        <DropdownMenuItem onClick={() => download({ scale: 2, transparent: true })}>
          2x — transparent background
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={() => run((node) => downloadSvg(node, title))}>
          SVG — vector
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>Download deck</DropdownMenuLabel>
        <DropdownMenuItem onClick={downloadDeckPptx}>
          <Presentation /> PowerPoint — all slides (.pptx)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={copy}>
          <Clipboard /> Copy to clipboard (2x)
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuLabel>
          {singleSelected
            ? `Export selection — ${singleSelected.type}`
            : "Export selection — select one element"}
        </DropdownMenuLabel>
        <DropdownMenuItem
          disabled={!singleSelected}
          onClick={() => downloadSelection({ scale: 2, transparent: true })}
        >
          <Crop /> PNG — 2x, transparent
        </DropdownMenuItem>
        <DropdownMenuItem disabled={!singleSelected} onClick={downloadSelectionSvg}>
          <Crop /> SVG — vector
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
