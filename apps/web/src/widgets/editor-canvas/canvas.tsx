"use client";

import { cn } from "@prismshot/ui";
import * as React from "react";

import { makeArrowElement, type ArrowElement, type SceneElement, type Slide } from "@/entities/scene";
import { activeHighlight, revealedText } from "@/shared/lib/animation";
import { arrowGeometry } from "@/shared/lib/arrow-geometry";
import { backgroundStyle, NOISE_DATA_URI } from "@/shared/lib/background";
import { canvasBox, computeSnap, type Guide } from "@/shared/lib/snapping";
import { isAnimating, useAnimationStore } from "@/shared/stores/animation-store";
import {
  activeSlide,
  firstCodeElement,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { useUiStore } from "@/shared/stores/ui-store";
import { CodeCard } from "./code-card";
import {
  ArrowElementView,
  codeElementDoc,
  DraggableElement,
  ImageElementView,
  ShapeElementView,
  TextElementView,
} from "./elements";
import { MermaidCard } from "./mermaid-card";

export const exportFrameRef = React.createRef<HTMLDivElement>();

/** Finds the rendered DOM node for one element inside the export frame (used by "export selection"). */
export function getElementNode(id: string): HTMLElement | null {
  return exportFrameRef.current?.querySelector<HTMLElement>(`[data-element-id="${id}"]`) ?? null;
}

function ElementBody({
  el,
  editing,
  animatedCode,
  highlightLines,
}: {
  el: SceneElement;
  editing: boolean;
  animatedCode?: string;
  highlightLines?: [number, number] | null;
}) {
  const updateCodeSnippet = useEditorStore((s) => s.updateCodeSnippet);
  const setCodeTitle = useEditorStore((s) => s.setCodeTitle);
  const updateElement = useEditorStore((s) => s.updateElement);

  switch (el.type) {
    case "code":
      return (
        <CodeCard
          doc={codeElementDoc(el.snippet, animatedCode)}
          editable={editing}
          onCodeChange={(code) => updateCodeSnippet(el.id, { code })}
          onTitleChange={(title) => setCodeTitle(el.id, title)}
          highlightLines={highlightLines}
        />
      );
    case "text":
      return (
        <TextElementView el={el} editing={editing} onChange={(text) => updateElement(el.id, { text })} />
      );
    case "image":
      return <ImageElementView el={el} />;
    case "arrow":
      return <ArrowElementView el={el} />;
    case "shape":
      return <ShapeElementView el={el} />;
    case "mermaid":
      return <MermaidCard code={el.code} theme={el.theme} width={el.width} />;
  }
}

/** Amber alignment lines drawn while dragging a single element near another edge/center. */
function SnapGuides({ guides, width, height }: { guides: Guide[]; width: number; height: number }) {
  if (guides.length === 0) return null;
  return (
    <>
      {guides.map((g) => (
        <div
          key={`${g.axis}-${g.pos}`}
          aria-hidden
          data-no-export
          className="pointer-events-none absolute bg-ring"
          style={
            g.axis === "x"
              ? { left: g.pos, top: 0, width: 1, height }
              : { top: g.pos, left: 0, height: 1, width }
          }
        />
      ))}
    </>
  );
}

/** Rubber-band selection rectangle drawn while marquee-dragging on empty canvas. */
function MarqueeBox({ rect }: { rect: { left: number; top: number; width: number; height: number } }) {
  return (
    <div
      aria-hidden
      data-no-export
      className="pointer-events-none absolute rounded-sm border border-ring bg-ring/10"
      style={rect}
    />
  );
}

/** Live rubber-band preview while the "draw line/arrow" tool is dragging out a new arrow — matches the default style `makeArrowElement` will actually create. */
function ArrowDraftPreview({
  x0,
  y0,
  x1,
  y1,
  width,
  height,
}: {
  x0: number;
  y0: number;
  x1: number;
  y1: number;
  width: number;
  height: number;
}) {
  return (
    <svg
      aria-hidden
      data-no-export
      className="pointer-events-none absolute inset-0 overflow-visible"
      width={width}
      height={height}
    >
      <defs>
        <marker
          id="arrow-draft-end"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth={5}
          markerHeight={5}
          orient="auto-start-reverse"
        >
          <path d="M 0 0 L 10 5 L 0 10 z" fill="#f5a623" />
        </marker>
      </defs>
      <line
        x1={x0}
        y1={y0}
        x2={x1}
        y2={y1}
        stroke="#f5a623"
        strokeWidth={3}
        strokeLinecap="round"
        strokeDasharray="6 4"
        markerEnd="url(#arrow-draft-end)"
      />
    </svg>
  );
}

/** Below this drag distance (px), a line-tool click is treated as a tap, not a draw — cancels back to the select tool without creating a zero-length arrow. */
const MIN_ARROW_DRAG = 6;

type ArrowHandleDrag =
  | { kind: "start"; fixed: { x: number; y: number } }
  | { kind: "end"; fixed: { x: number; y: number } }
  | { kind: "c1"; anchor: { x: number; y: number } }
  | { kind: "c2"; anchor: { x: number; y: number } };

/** Small round grip — blue for the two endpoints, green for the two independent curve handles. Matches the drag-to-edit convention used by Snappify/Illustrator-style curve editing. */
function ArrowGrip({
  x,
  y,
  tone,
  cursor,
  onPointerDown,
  onPointerMove,
  onPointerUp,
}: {
  x: number;
  y: number;
  tone: "endpoint" | "bend";
  cursor: string;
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
        "absolute size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow",
        tone === "endpoint" ? "bg-blue-500" : "bg-green-500",
      )}
      // Rendered as a sibling of the arrow's own positioned DraggableElement
      // wrapper (not a descendant of it), so it's compared against *every*
      // element's z-index for paint order, not just this arrow's. A fixed,
      // very high z-index guarantees the grip always wins that comparison
      // and receives the pointer event instead of the move-overlay beneath it.
      style={{ left: x, top: y, cursor, zIndex: 1000 }}
    />
  );
}

/** Dashed guide line from an endpoint to its own curve handle — same visual language as Illustrator/Snappify bezier handles, so it's clear which handle bends which end. */
function ArrowHandleGuide({ x1, y1, x2, y2 }: { x1: number; y1: number; x2: number; y2: number }) {
  return (
    <line
      x1={x1}
      y1={y1}
      x2={x2}
      y2={y2}
      stroke="#3b82f6"
      strokeWidth={1}
      strokeDasharray="4 3"
      vectorEffect="non-scaling-stroke"
    />
  );
}

/**
 * Replaces the generic resize/rotate transform box for a selected, lone
 * arrow: two draggable endpoint grips (reshape the line by moving either end
 * independently, keeping the other end fixed) plus two INDEPENDENT draggable
 * curve handles — one anchored to each end, each connected to its endpoint
 * by a dashed guide line — so either side of the line can bend on its own
 * for an asymmetric curve, rather than one shared midpoint bow that can only
 * ever bow symmetrically. Works starting from a straight line: both curve
 * handles start out sitting on the segment itself, and dragging either one
 * switches the line to curved. Positions are absolute canvas coordinates,
 * since this renders as a sibling of the element's own positioned wrapper
 * rather than inside it.
 */
function ArrowHandles({
  el,
  frameElRef,
  canvasSize,
  onCommit,
}: {
  el: ArrowElement;
  frameElRef: React.RefObject<HTMLDivElement | null>;
  canvasSize: { width: number; height: number };
  onCommit: (patch: Partial<Pick<ArrowElement, "x" | "y" | "dx" | "dy" | "c1" | "c2" | "curve">>) => void;
}) {
  const curved = (el.curve ?? "straight") === "curved";
  const geo = arrowGeometry(el.dx, el.dy, el.thickness, curved, { c1: el.c1, c2: el.c2 });
  const dragRef = React.useRef<ArrowHandleDrag | null>(null);

  const toCanvasLocal = (clientX: number, clientY: number) => {
    const rect = frameElRef.current!.getBoundingClientRect();
    return { x: clientX - rect.left, y: clientY - rect.top };
  };

  const startEndpointDrag = (kind: "start" | "end") => (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    // The endpoint NOT being dragged stays put — capture its absolute canvas
    // position once, up front, rather than re-deriving it from `el` on every
    // move (which would compound rounding as x/y/dx/dy all shift together).
    const fixedLocal = kind === "start" ? { x: geo.x2, y: geo.y2 } : { x: geo.x1, y: geo.y1 };
    dragRef.current = { kind, fixed: { x: el.x + fixedLocal.x, y: el.y + fixedLocal.y } };
  };

  const startHandleDrag = (kind: "c1" | "c2") => (e: React.PointerEvent) => {
    e.stopPropagation();
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    // c1/c2 are stored as offsets from their OWN endpoint, so the anchor to
    // subtract the pointer against is that endpoint — captured once, as
    // with the endpoint drag above, so it can't drift mid-drag.
    const anchorLocal = kind === "c1" ? { x: geo.x1, y: geo.y1 } : { x: geo.x2, y: geo.y2 };
    dragRef.current = { kind, anchor: { x: el.x + anchorLocal.x, y: el.y + anchorLocal.y } };
  };

  const onMove = (e: React.PointerEvent) => {
    const drag = dragRef.current;
    if (!drag) return;
    const p = toCanvasLocal(e.clientX, e.clientY);

    if (drag.kind === "c1" || drag.kind === "c2") {
      // Free 2D drag — the offset is just "pointer minus this handle's own
      // anchor endpoint", no perpendicular projection needed.
      const offset = { x: p.x - drag.anchor.x, y: p.y - drag.anchor.y };
      onCommit({ curve: "curved", [drag.kind]: offset } as Partial<ArrowElement>);
      return;
    }

    // Dragging an endpoint: the OTHER endpoint (`drag.fixed`) stays put; the
    // dragged one moves to the pointer. Re-derive x/y from where the fixed
    // padding-relative origin needs to land so the fixed endpoint doesn't
    // shift even though the padding itself changes with the new dx/dy.
    // c1/c2 are relative to their own endpoint already, so they carry along
    // for free and don't need adjusting here.
    const absStart = drag.kind === "start" ? p : drag.fixed;
    const absEnd = drag.kind === "start" ? drag.fixed : p;
    const dx = absEnd.x - absStart.x;
    const dy = absEnd.y - absStart.y;
    const newGeo = arrowGeometry(dx, dy, el.thickness, curved, { c1: el.c1, c2: el.c2 });
    onCommit({ x: absStart.x - newGeo.x1, y: absStart.y - newGeo.y1, dx, dy });
  };

  const onUp = (e: React.PointerEvent) => {
    if (dragRef.current) (e.target as HTMLElement).releasePointerCapture(e.pointerId);
    dragRef.current = null;
  };

  const start = { x: el.x + geo.x1, y: el.y + geo.y1 };
  const end = { x: el.x + geo.x2, y: el.y + geo.y2 };
  const c1 = { x: el.x + geo.c1x, y: el.y + geo.c1y };
  const c2 = { x: el.x + geo.c2x, y: el.y + geo.c2y };

  return (
    <>
      <svg
        aria-hidden
        data-no-export
        className="pointer-events-none absolute inset-0 overflow-visible"
        width={canvasSize.width}
        height={canvasSize.height}
      >
        <ArrowHandleGuide x1={start.x} y1={start.y} x2={c1.x} y2={c1.y} />
        <ArrowHandleGuide x1={end.x} y1={end.y} x2={c2.x} y2={c2.y} />
      </svg>
      <ArrowGrip x={start.x} y={start.y} tone="endpoint" cursor="move" onPointerDown={startEndpointDrag("start")} onPointerMove={onMove} onPointerUp={onUp} />
      <ArrowGrip x={end.x} y={end.y} tone="endpoint" cursor="move" onPointerDown={startEndpointDrag("end")} onPointerMove={onMove} onPointerUp={onUp} />
      <ArrowGrip x={c1.x} y={c1.y} tone="bend" cursor="grab" onPointerDown={startHandleDrag("c1")} onPointerMove={onMove} onPointerUp={onUp} />
      <ArrowGrip x={c2.x} y={c2.y} tone="bend" cursor="grab" onPointerDown={startHandleDrag("c2")} onPointerMove={onMove} onPointerUp={onUp} />
    </>
  );
}

export function SlideCanvas({
  slide,
  interactive,
  frameRef,
}: {
  slide: Slide;
  interactive: boolean;
  frameRef?: React.Ref<HTMLDivElement>;
}) {
  const doc = useEditorStore((s) => s.doc);
  const updateElement = useEditorStore((s) => s.updateElement);
  const moveElements = useEditorStore((s) => s.moveElements);
  const removeElements = useEditorStore((s) => s.removeElements);
  const addElement = useEditorStore((s) => s.addElement);
  const ui = useUiStore();
  const progress = useAnimationStore((s) => s.progress);
  const playing = useAnimationStore((s) => s.playing);

  const frameElRef = React.useRef<HTMLDivElement | null>(null);
  const nodesRef = React.useRef(new Map<string, HTMLDivElement>());
  const [guides, setGuides] = React.useState<Guide[]>([]);
  const [marquee, setMarquee] = React.useState<{ x0: number; y0: number; x1: number; y1: number } | null>(
    null,
  );
  const [drawingArrow, setDrawingArrow] = React.useState<
    { x0: number; y0: number; x1: number; y1: number } | null
  >(null);

  const registerNode = React.useCallback((id: string, node: HTMLDivElement | null) => {
    if (node) nodesRef.current.set(id, node);
    else nodesRef.current.delete(id);
  }, []);

  const setFrameRef = React.useCallback(
    (node: HTMLDivElement | null) => {
      frameElRef.current = node;
      if (typeof frameRef === "function") frameRef(node);
      else if (frameRef && "current" in frameRef) (frameRef as React.RefObject<HTMLDivElement | null>).current = node;
    },
    [frameRef],
  );

  const animating = isAnimating({ playing, progress });
  const animTarget = animating ? firstCodeElement(slide) : undefined;

  React.useEffect(() => {
    if (!interactive) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && useUiStore.getState().activeTool === "arrow") {
        setDrawingArrow(null);
        useUiStore.getState().setActiveTool("select");
        return;
      }
      if (e.key !== "Backspace" && e.key !== "Delete") return;
      const { selectedIds, editingId } = useUiStore.getState();
      const target = e.target as HTMLElement;
      if (selectedIds.length === 0 || editingId || ["INPUT", "TEXTAREA"].includes(target?.tagName)) return;
      e.preventDefault();
      removeElements(selectedIds);
      useUiStore.getState().clear();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [interactive, removeElements]);

  const { canvas } = doc;

  const handleSnap = React.useCallback(
    (id: string, x: number, y: number, size: { width: number; height: number }) => {
      const targets = [canvasBox(canvas.width, canvas.height)];
      for (const other of slide.elements) {
        if (other.id === id) continue;
        const node = nodesRef.current.get(other.id);
        if (!node) continue;
        targets.push({ x: other.x, y: other.y, width: node.offsetWidth, height: node.offsetHeight });
      }
      return computeSnap({ x, y, width: size.width, height: size.height }, targets);
    },
    [slide, canvas.width, canvas.height],
  );

  const onFramePointerDown = (e: React.PointerEvent) => {
    if (!interactive) return;
    const rect = frameElRef.current!.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    if (ui.activeTool === "arrow") {
      // Drawing is armed for the whole frame (not gated on empty-canvas clicks
      // like the marquee below) — elements are made non-interactive while this
      // tool is active (see `interactive={... && ui.activeTool !== "arrow"}`
      // below), so a line can be drawn starting anywhere on the slide.
      e.preventDefault();
      (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
      setDrawingArrow({ x0: x, y0: y, x1: x, y1: y });
      return;
    }
    if (e.target !== e.currentTarget) return;
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    setMarquee({ x0: x, y0: y, x1: x, y1: y });
  };

  const onFramePointerMove = (e: React.PointerEvent) => {
    const rect = frameElRef.current!.getBoundingClientRect();
    if (drawingArrow) {
      setDrawingArrow({ ...drawingArrow, x1: e.clientX - rect.left, y1: e.clientY - rect.top });
      return;
    }
    if (!marquee) return;
    setMarquee({ ...marquee, x1: e.clientX - rect.left, y1: e.clientY - rect.top });
  };

  const onFramePointerUp = () => {
    if (drawingArrow) {
      const dx = drawingArrow.x1 - drawingArrow.x0;
      const dy = drawingArrow.y1 - drawingArrow.y0;
      if (Math.hypot(dx, dy) >= MIN_ARROW_DRAG) {
        const el = makeArrowElement({ x: drawingArrow.x0, y: drawingArrow.y0, dx, dy });
        addElement(el);
        ui.select(el.id);
      }
      setDrawingArrow(null);
      ui.setActiveTool("select");
      return;
    }
    if (!marquee) return;
    const left = Math.min(marquee.x0, marquee.x1);
    const right = Math.max(marquee.x0, marquee.x1);
    const top = Math.min(marquee.y0, marquee.y1);
    const bottom = Math.max(marquee.y0, marquee.y1);
    if (right - left < 4 && bottom - top < 4) {
      ui.clear();
    } else {
      const hits: string[] = [];
      for (const el of slide.elements) {
        const node = nodesRef.current.get(el.id);
        const w = node?.offsetWidth ?? 0;
        const h = node?.offsetHeight ?? 0;
        const intersects = el.x < right && el.x + w > left && el.y < bottom && el.y + h > top;
        if (intersects) hits.push(el.id);
      }
      ui.selectMany(hits);
    }
    setMarquee(null);
  };

  return (
    <div
      ref={setFrameRef}
      className={cn(
        "relative shrink-0 overflow-hidden",
        interactive && ui.activeTool === "arrow" && "cursor-crosshair",
      )}
      style={{ width: canvas.width, height: canvas.height, ...backgroundStyle(slide.background) }}
      data-export-frame
      onPointerDown={onFramePointerDown}
      onPointerMove={onFramePointerMove}
      onPointerUp={onFramePointerUp}
    >
      {slide.background.noise && slide.background.type !== "transparent" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: NOISE_DATA_URI, opacity: 0.4, mixBlendMode: "overlay" }}
        />
      )}

      {slide.elements.map((el) => {
        const selected = interactive && ui.selectedIds.includes(el.id);
        const movingIds = selected && ui.selectedIds.length > 1 ? ui.selectedIds : [el.id];
        const soleSelected = selected && ui.selectedIds.length === 1;
        const editing = interactive && ui.editingId === el.id;
        return (
          <React.Fragment key={el.id}>
            <DraggableElement
              el={el}
              selected={selected}
              editing={editing}
              interactive={interactive && !animating && ui.activeTool !== "arrow"}
              movingIds={movingIds}
              onSelect={(additive) => ui.select(el.id, additive)}
              onEdit={() => ui.edit(el.id)}
              onMove={(ids, dx, dy) => moveElements(ids, dx, dy)}
              onSnap={handleSnap}
              onGuidesChange={setGuides}
              registerNode={registerNode}
              // Arrows get their own endpoint/bend grips (below) instead of the
              // generic corner-resize/rotate box, which doesn't make sense for a line.
              showTransform={soleSelected && el.type !== "arrow"}
              onTransform={(patch) => updateElement(el.id, patch)}
            >
              <ElementBody
                el={el}
                editing={editing}
                animatedCode={
                  el.id === animTarget?.id
                    ? revealedText(animTarget.snippet.code, progress, slide.revealMode ?? "char")
                    : undefined
                }
                highlightLines={
                  el.id === animTarget?.id ? activeHighlight(slide.highlights ?? [], progress) : undefined
                }
              />
            </DraggableElement>
            {el.type === "arrow" && soleSelected && !animating && ui.activeTool !== "arrow" && !editing && (
              <ArrowHandles
                el={el}
                frameElRef={frameElRef}
                canvasSize={{ width: canvas.width, height: canvas.height }}
                onCommit={(patch) => updateElement(el.id, patch)}
              />
            )}
          </React.Fragment>
        );
      })}

      <SnapGuides guides={guides} width={canvas.width} height={canvas.height} />

      {marquee && (
        <MarqueeBox
          rect={{
            left: Math.min(marquee.x0, marquee.x1),
            top: Math.min(marquee.y0, marquee.y1),
            width: Math.abs(marquee.x1 - marquee.x0),
            height: Math.abs(marquee.y1 - marquee.y0),
          }}
        />
      )}

      {drawingArrow && (
        <ArrowDraftPreview
          x0={drawingArrow.x0}
          y0={drawingArrow.y0}
          x1={drawingArrow.x1}
          y1={drawingArrow.y1}
          width={canvas.width}
          height={canvas.height}
        />
      )}

      {canvas.watermark && (
        <div className="pointer-events-none absolute bottom-2 right-3 text-[10px] text-white/30">
          made with Prismshot
        </div>
      )}
    </div>
  );
}

/** The editor stage: dot grid, centered artboard, checkerboard when transparent. */
export function EditorCanvas() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const slide = activeSlide({ doc, activeSlideId });
  const transparent = slide.background.type === "transparent";

  return (
    // Centering via `m-auto` on the child (not `items-center`/`justify-center`
    // here) — flexbox's align/justify-center combined with `overflow-auto`
    // has a well-known bug where the container's scrollable bounds get
    // computed wrong, letting you scroll into empty space around the artboard
    // that shouldn't be reachable. Auto-margins on the child sidestep it.
    <div className="canvas-stage flex min-h-0 flex-1 overflow-auto p-8">
      <div className={`m-auto${transparent ? " checkerboard" : ""}`}>
        <SlideCanvas slide={slide} interactive frameRef={exportFrameRef} />
      </div>
    </div>
  );
}
