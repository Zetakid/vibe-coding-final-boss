"use client";

import { cn } from "@prismshot/ui";
import * as React from "react";

import type { ArrowElement, ArrowMarker, ImageElement, SceneElement, ShapeElement, TextElement } from "@/entities/scene";
import type { SnippetDoc } from "@/entities/snippet";
import { arrowGeometry } from "@/shared/lib/arrow-geometry";
import type { Guide } from "@/shared/lib/snapping";
import { rotationFromDrag, scaleFromPointer, type Point } from "@/shared/lib/transform";
import { CodeCard } from "./code-card";

/** Adapt a code element into the SnippetDoc shape CodeCard renders (bare mode). */
export function codeElementDoc(
  snippet: Extract<SceneElement, { type: "code" }>["snippet"],
  codeOverride?: string,
): SnippetDoc {
  return {
    schemaVersion: 1,
    ...snippet,
    code: codeOverride ?? snippet.code,
    background: { type: "transparent", color: "#000", from: "#000", to: "#000", angle: 0 },
    padding: 0,
    watermark: false,
  };
}

export function TextElementView({
  el,
  editing,
  onChange,
}: {
  el: TextElement;
  editing: boolean;
  onChange: (text: string) => void;
}) {
  const style: React.CSSProperties = {
    fontSize: el.fontSize,
    color: el.color,
    fontWeight: el.bold ? 700 : 400,
    lineHeight: 1.3,
  };
  if (editing) {
    return (
      <textarea
        value={el.text}
        onChange={(e) => onChange(e.target.value)}
        autoFocus
        spellCheck={false}
        aria-label="Text"
        className="min-w-40 resize-none bg-transparent outline-none"
        style={style}
        rows={Math.max(1, el.text.split("\n").length)}
      />
    );
  }
  return (
    <div className="whitespace-pre-wrap" style={style}>
      {el.text}
    </div>
  );
}

export function ImageElementView({ el }: { el: ImageElement }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={el.url}
      alt=""
      draggable={false}
      className="select-none"
      style={{ width: el.width, borderRadius: el.radius }}
    />
  );
}

/** One `<marker>` def, reused for both ends — chevrons auto-flip via `auto-start-reverse`. */
function ArrowMarkerDef({ id, kind, color }: { id: string; kind: ArrowMarker; color: string }) {
  if (kind === "none") return null;
  if (kind === "dot") {
    return (
      <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth={4} markerHeight={4}>
        <circle cx={5} cy={5} r={4} fill={color} />
      </marker>
    );
  }
  if (kind === "square") {
    return (
      <marker id={id} viewBox="0 0 10 10" refX="5" refY="5" markerWidth={4} markerHeight={4}>
        <rect x={1} y={1} width={8} height={8} fill={color} />
      </marker>
    );
  }
  return (
    <marker
      id={id}
      viewBox="0 0 10 10"
      refX="8"
      refY="5"
      markerWidth={5}
      markerHeight={5}
      orient="auto-start-reverse"
    >
      <path d="M 0 0 L 10 5 L 0 10 z" fill={color} />
    </marker>
  );
}

/** Round-capped strokes: a near-zero dash length reads as a row of dots. */
function dashArrayFor(dash: NonNullable<ArrowElement["dash"]>, thickness: number): string | undefined {
  switch (dash) {
    case "dashed":
      return `${thickness * 3} ${thickness * 2}`;
    case "dotted":
      return `0.1 ${thickness * 2.2}`;
    default:
      return undefined;
  }
}

export function ArrowElementView({ el }: { el: ArrowElement }) {
  const curved = (el.curve ?? "straight") === "curved";
  const dash = el.dash ?? "solid";
  const startMarker = el.startMarker ?? "none";
  const endMarker = el.endMarker ?? "arrow";
  const geo = arrowGeometry(el.dx, el.dy, el.thickness, curved, { c1: el.c1, c2: el.c2 });
  const startId = `arrow-start-${el.id}`;
  const endId = `arrow-end-${el.id}`;
  const dashArray = dashArrayFor(dash, el.thickness);

  const pathD = curved
    ? `M ${geo.x1} ${geo.y1} C ${geo.c1x} ${geo.c1y} ${geo.c2x} ${geo.c2y} ${geo.x2} ${geo.y2}`
    : `M ${geo.x1} ${geo.y1} L ${geo.x2} ${geo.y2}`;

  return (
    <svg width={geo.width} height={geo.height} className="overflow-visible" aria-hidden>
      <defs>
        <ArrowMarkerDef id={startId} kind={startMarker} color={el.color} />
        <ArrowMarkerDef id={endId} kind={endMarker} color={el.color} />
      </defs>
      <path
        d={pathD}
        fill="none"
        stroke={el.color}
        strokeWidth={el.thickness}
        strokeLinecap="round"
        strokeDasharray={dashArray}
        markerStart={startMarker !== "none" ? `url(#${startId})` : undefined}
        markerEnd={endMarker !== "none" ? `url(#${endId})` : undefined}
      />
    </svg>
  );
}

/** Rectangle/ellipse via a plain box; line via a thin horizontal SVG stroke — rotate it with the transform box to angle it. */
export function ShapeElementView({ el }: { el: ShapeElement }) {
  if (el.kind === "line") {
    const h = Math.max(el.strokeWidth, 4);
    return (
      <svg width={el.width} height={h} className="overflow-visible" aria-hidden>
        <line
          x1={0}
          y1={h / 2}
          x2={el.width}
          y2={h / 2}
          stroke={el.fill}
          strokeWidth={Math.max(1, el.strokeWidth)}
          strokeLinecap="round"
        />
      </svg>
    );
  }
  return (
    <div
      aria-hidden
      style={{
        width: el.width,
        height: el.height,
        backgroundColor: el.fill,
        border: el.strokeWidth > 0 ? `${el.strokeWidth}px solid ${el.stroke}` : undefined,
        borderRadius: el.kind === "ellipse" ? "9999px" : el.radius,
      }}
    />
  );
}

export interface DraggableProps {
  el: SceneElement;
  selected: boolean;
  editing: boolean;
  interactive: boolean;
  /** Ids that move together when this element is dragged (includes `el.id`). */
  movingIds: string[];
  /** Show resize/rotate handles — single-selection only (group transforms aren't supported yet). */
  showTransform: boolean;
  onSelect: (additive: boolean) => void;
  onEdit: () => void;
  /** Called once on drop with the final pixel delta to apply to every id in `movingIds`. */
  onMove: (ids: string[], dx: number, dy: number) => void;
  /** Committed once on release of a resize/rotate handle. */
  onTransform: (patch: { scale?: number; rotation?: number }) => void;
  /**
   * Live smart-guide snapping — called on every pointer move while dragging a
   * lone element (never during a group drag). Returns the corrected position
   * plus the guide lines to draw.
   */
  onSnap?: (id: string, x: number, y: number, size: { width: number; height: number }) => {
    x: number;
    y: number;
    guides: Guide[];
  };
  onGuidesChange?: (guides: Guide[]) => void;
  /** Registers/unregisters this element's DOM node so siblings can measure it for snapping/marquee. */
  registerNode?: (id: string, node: HTMLDivElement | null) => void;
  children: React.ReactNode;
}

type DragState =
  | { mode: "move"; startX: number; startY: number; ox: number; oy: number; additive: boolean; wasSelected: boolean }
  | { mode: "resize"; center: Point; naturalHalfDiagonal: number; scale: number }
  | { mode: "rotate"; center: Point; from: Point; startRotation: number; rotation: number };

/** Small fixed-visual-size square/circle handle — counter-scales so it stays gripable at any zoom. */
function Handle({
  shape,
  cursor,
  style,
  invScale,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  shape: "square" | "circle";
  cursor: string;
  style: React.CSSProperties;
  invScale: number;
  onPointerDown: (e: React.PointerEvent) => void;
  onPointerMove: (e: React.PointerEvent) => void;
  onPointerUp: (e: React.PointerEvent) => void;
}) {
  return (
    <div
      role="presentation"
      data-no-export
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      className={cn(
        "absolute size-2.5 border border-ring bg-background shadow-sm",
        shape === "circle" ? "rounded-full" : "rounded-[2px]",
      )}
      style={{ ...style, cursor, transform: `${style.transform ?? ""} scale(${invScale})` }}
    />
  );
}

/**
 * Positions an element on the canvas. Click = select (shift/cmd-click adds to
 * the selection), drag = move (the whole selection moves together when this
 * element is already part of a multi-selection), double-click = enter edit
 * mode (overlay lifts so inner inputs work). When it's the lone selection,
 * corner handles resize (uniform scale from center) and a handle above the
 * top edge rotates — both purely visual until release, when they commit.
 */
export function DraggableElement({
  el,
  selected,
  editing,
  interactive,
  movingIds,
  showTransform,
  onSelect,
  onEdit,
  onMove,
  onTransform,
  onSnap,
  onGuidesChange,
  registerNode,
  children,
}: DraggableProps) {
  const [drag, setDrag] = React.useState<DragState | null>(null);
  const nodeRef = React.useRef<HTMLDivElement | null>(null);
  const sizeRef = React.useRef({ width: 0, height: 0 });

  const setRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      nodeRef.current = node;
      registerNode?.(el.id, node);
    },
    [el.id, registerNode],
  );

  const baseRotation = el.rotation ?? 0;
  const baseScale = el.scale ?? 1;

  const pos = drag?.mode === "move" ? { x: el.x + drag.ox, y: el.y + drag.oy } : { x: el.x, y: el.y };
  const liveRotation = drag?.mode === "rotate" ? drag.rotation : baseRotation;
  const liveScale = drag?.mode === "resize" ? drag.scale : baseScale;

  const onMovePointerDown = (e: React.PointerEvent) => {
    if (!interactive || editing) return;
    e.stopPropagation();
    const additive = e.shiftKey || e.metaKey || e.ctrlKey;
    if (!selected) onSelect(additive);
    if (nodeRef.current) {
      sizeRef.current = { width: nodeRef.current.offsetWidth, height: nodeRef.current.offsetHeight };
    }
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ mode: "move", startX: e.clientX, startY: e.clientY, ox: 0, oy: 0, additive, wasSelected: selected });
  };

  const onResizePointerDown = (e: React.PointerEvent) => {
    if (!interactive || !nodeRef.current) return;
    e.stopPropagation();
    const rect = nodeRef.current.getBoundingClientRect();
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    const naturalHalfDiagonal = Math.hypot(nodeRef.current.offsetWidth, nodeRef.current.offsetHeight) / 2;
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({ mode: "resize", center, naturalHalfDiagonal, scale: baseScale });
  };

  const onRotatePointerDown = (e: React.PointerEvent) => {
    if (!interactive || !nodeRef.current) return;
    e.stopPropagation();
    const rect = nodeRef.current.getBoundingClientRect();
    const center = { x: rect.left + rect.width / 2, y: rect.top + rect.height / 2 };
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    setDrag({
      mode: "rotate",
      center,
      from: { x: e.clientX, y: e.clientY },
      startRotation: baseRotation,
      rotation: baseRotation,
    });
  };

  const onPointerMove = (e: React.PointerEvent) => {
    if (!drag) return;
    if (drag.mode === "move") {
      let ox = e.clientX - drag.startX;
      let oy = e.clientY - drag.startY;
      if (movingIds.length === 1 && onSnap) {
        const snapped = onSnap(el.id, el.x + ox, el.y + oy, sizeRef.current);
        ox = snapped.x - el.x;
        oy = snapped.y - el.y;
        onGuidesChange?.(snapped.guides);
      }
      setDrag({ ...drag, ox, oy });
    } else if (drag.mode === "resize") {
      const scale = scaleFromPointer(drag.center, drag.naturalHalfDiagonal, { x: e.clientX, y: e.clientY });
      setDrag({ ...drag, scale });
    } else {
      const rotation = rotationFromDrag(
        drag.center,
        drag.from,
        { x: e.clientX, y: e.clientY },
        drag.startRotation,
      );
      setDrag({ ...drag, rotation });
    }
  };

  const onPointerUp = () => {
    if (!drag) return;
    if (drag.mode === "move") {
      const moved = drag.ox !== 0 || drag.oy !== 0;
      if (moved) onMove(movingIds, drag.ox, drag.oy);
      else if (drag.wasSelected) onSelect(drag.additive);
      onGuidesChange?.([]);
    } else if (drag.mode === "resize") {
      onTransform({ scale: drag.scale });
    } else {
      onTransform({ rotation: drag.rotation });
    }
    setDrag(null);
  };

  const invScale = 1 / (liveScale || 1);

  return (
    <div
      ref={setRef}
      className={cn("absolute", interactive && !editing && "cursor-grab active:cursor-grabbing")}
      style={{
        left: pos.x,
        top: pos.y,
        zIndex: el.z,
        transform: `rotate(${liveRotation}deg) scale(${liveScale})`,
        transformOrigin: "center",
      }}
      data-element-id={el.id}
    >
      {children}
      {interactive && (
        <div
          role="presentation"
          data-no-export
          className={cn(
            "absolute -inset-1 rounded-md transition-shadow",
            // Arrows already show dedicated endpoint/bend grips (see
            // `ArrowHandles` in canvas.tsx) that make selection obvious on
            // their own — the generic ring instead traces the *padded SVG's*
            // full diagonal bounding box, which reads as a confusing
            // rectangle floating around a thin line rather than a selection
            // indicator, so it's suppressed here specifically for arrows.
            selected && el.type !== "arrow" && "ring-2 ring-ring",
            editing && "pointer-events-none ring-2 ring-ring/40",
          )}
          onPointerDown={onMovePointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onDoubleClick={(e) => {
            e.stopPropagation();
            onEdit();
          }}
        />
      )}
      {interactive && showTransform && !editing && (
        <>
          {(
            [
              ["nw", { top: 0, left: 0, transform: "translate(-50%, -50%)" }, "nwse-resize"],
              ["ne", { top: 0, left: "100%", transform: "translate(-50%, -50%)" }, "nesw-resize"],
              ["sw", { top: "100%", left: 0, transform: "translate(-50%, -50%)" }, "nesw-resize"],
              ["se", { top: "100%", left: "100%", transform: "translate(-50%, -50%)" }, "nwse-resize"],
            ] as const
          ).map(([key, style, cursor]) => (
            <Handle
              key={key}
              shape="square"
              cursor={cursor}
              invScale={invScale}
              style={style}
              onPointerDown={onResizePointerDown}
              onPointerMove={onPointerMove}
              onPointerUp={onPointerUp}
            />
          ))}
          <div
            aria-hidden
            data-no-export
            className="absolute left-1/2 w-px bg-ring/50"
            style={{ top: -22, height: 22, transform: `translateX(-50%) scaleY(${invScale})` }}
          />
          <Handle
            shape="circle"
            cursor="grab"
            invScale={invScale}
            style={{ top: -22, left: "50%", transform: "translate(-50%, -50%)" }}
            onPointerDown={onRotatePointerDown}
            onPointerMove={onPointerMove}
            onPointerUp={onPointerUp}
          />
        </>
      )}
    </div>
  );
}
