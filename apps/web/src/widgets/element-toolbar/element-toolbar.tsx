"use client";

import {
  Button,
  cn,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@prismshot/ui";
import { Circle, Code2, GitBranch, ImagePlus, Minus, MoveUpRight, Square, Type } from "lucide-react";
import * as React from "react";

import {
  makeCodeElement,
  makeImageElement,
  makeMermaidElement,
  makeShapeElement,
  makeTextElement,
  type ShapeKind,
} from "@/entities/scene";
import { useEditorStore } from "@/shared/stores/editor-store";
import { useUiStore } from "@/shared/stores/ui-store";
import { GifPicker } from "./gif-picker";
import { StickerPicker } from "./sticker-picker";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

const SHAPE_KINDS: { kind: ShapeKind; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { kind: "rectangle", label: "Rectangle", icon: Square },
  { kind: "ellipse", label: "Ellipse", icon: Circle },
  { kind: "line", label: "Line", icon: Minus },
];

function ToolButton({
  label,
  onClick,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={active ? "secondary" : "ghost"}
          size="icon"
          aria-label={label}
          aria-pressed={active}
          onClick={onClick}
          className={cn(active && "ring-2 ring-ring/60")}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent side="right">{label}</TooltipContent>
    </Tooltip>
  );
}

/** Left rail: add elements to the active slide. */
export function ElementToolbar() {
  const addElement = useEditorStore((s) => s.addElement);
  const select = useUiStore((s) => s.select);
  const activeTool = useUiStore((s) => s.activeTool);
  const setActiveTool = useUiStore((s) => s.setActiveTool);

  const add = (el: Parameters<typeof addElement>[0]) => {
    addElement(el);
    select(el.id);
  };

  return (
    <div className="flex w-12 shrink-0 flex-col items-center gap-1 border-r border-border bg-surface py-3">
      <ToolButton label="Add code block" onClick={() => add(makeCodeElement({ x: 100, y: 80 }))}>
        <Code2 />
      </ToolButton>
      <ToolButton label="Add text" onClick={() => add(makeTextElement({ x: 120, y: 40 }))}>
        <Type />
      </ToolButton>
      <ToolButton
        label={activeTool === "arrow" ? "Drawing line — click canvas to place, Esc to cancel" : "Draw line/arrow"}
        active={activeTool === "arrow"}
        onClick={() => setActiveTool(activeTool === "arrow" ? "select" : "arrow")}
      >
        <MoveUpRight />
      </ToolButton>
      <DropdownMenu>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Add shape">
                <Square />
              </Button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="right">Add shape</TooltipContent>
        </Tooltip>
        <DropdownMenuContent side="right" align="start">
          {SHAPE_KINDS.map(({ kind, label, icon: Icon }) => (
            <DropdownMenuItem
              key={kind}
              onClick={() => add(makeShapeElement({ kind, x: 160, y: 160 }))}
            >
              <Icon className="mr-2 size-4" /> {label}
            </DropdownMenuItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>
      <ToolButton label="Add diagram" onClick={() => add(makeMermaidElement({ x: 140, y: 120 }))}>
        <GitBranch />
      </ToolButton>
      <StickerPicker onPick={(emoji) => add(makeTextElement({ x: 160, y: 160, text: emoji, fontSize: 64, bold: false }))} />
      <GifPicker onPick={(dataUri) => add(makeImageElement(dataUri, { x: 160, y: 160, width: 120 }))} />
      <Tooltip>
        <TooltipTrigger asChild>
          <label className="inline-flex">
            <Button variant="ghost" size="icon" aria-label="Add image" asChild>
              <span className="cursor-pointer">
                <ImagePlus />
              </span>
            </Button>
            <input
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={(e) => {
                const file = e.target.files?.[0];
                e.target.value = "";
                if (!file) return;
                if (file.size > MAX_IMAGE_BYTES) {
                  window.alert("Image is larger than 4 MB — please pick a smaller one.");
                  return;
                }
                const reader = new FileReader();
                reader.onload = () => add(makeImageElement(String(reader.result), { x: 180, y: 140 }));
                reader.readAsDataURL(file);
              }}
            />
          </label>
        </TooltipTrigger>
        <TooltipContent side="right">Add image</TooltipContent>
      </Tooltip>
    </div>
  );
}
