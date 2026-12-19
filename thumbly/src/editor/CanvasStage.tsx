"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import Konva from "konva";
import { Ellipse, Image as KImage, Layer as KLayer, Rect, Shape, Stage, Text, Transformer } from "react-konva";
import { renderFramed } from "./frames";
import { makeOutline } from "./outline";
import { useMedia } from "./useMedia";
import { useSrc } from "./useSrc";
import { CANVAS, GRID_CROP, ZONES } from "./reels";
import { fontSpec } from "./presets";
import { setStage } from "./stage";
import { useEditor } from "./store";
import type { Bg, ImageBg, ImageLayer, Layer, ShapeLayer, TextLayer } from "./types";

type Commit = (id: string, patch: Record<string, unknown>) => void;
type NodeProps = { onSelect: () => void; onCommit: Commit };

const round = Math.round;
const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const pct = (n: number, of: number) => `${(n / of) * 100}%`;

function bgProps(bg: Exclude<Bg, ImageBg>) {
  if (bg.kind === "solid") return { fill: bg.color };
  const a = (bg.angle * Math.PI) / 180;
  const dx = Math.sin(a);
  const dy = -Math.cos(a);
  const len = Math.abs(CANVAS.w * dx) + Math.abs(CANVAS.h * dy);
  const cx = CANVAS.w / 2;
  const cy = CANVAS.h / 2;
  return {
    fillLinearGradientStartPoint: { x: cx - (dx * len) / 2, y: cy - (dy * len) / 2 },
    fillLinearGradientEndPoint: { x: cx + (dx * len) / 2, y: cy + (dy * len) / 2 },
    fillLinearGradientColorStops: bg.stops.flatMap((c, i) => [i / (bg.stops.length - 1), c]),
  };
}

function useImg(src: string) {
  const url = useSrc(src);
  const [img, setImg] = useState<HTMLImageElement | null>(null);
  useEffect(() => {
    if (!url) return;
    const i = new window.Image();
    i.onload = () => setImg(i);
    i.src = url;
    return () => {
      i.onload = null;
    };
  }, [url]);
  return img;
}

const focusText = () => document.getElementById("prop-text")?.focus();

// Cursors: open hand over a layer, closed hand while dragging. Resize/rotate cursors come from the Transformer handles.
const setCursor = (e: Konva.KonvaEventObject<Event>, cursor: string) => {
  const stage = e.target.getStage();
  if (stage) stage.container().style.cursor = cursor;
};
const hover = (locked: boolean) => ({
  onMouseEnter: (e: Konva.KonvaEventObject<MouseEvent>) => setCursor(e, locked ? "pointer" : "grab"),
  onMouseLeave: (e: Konva.KonvaEventObject<MouseEvent>) => setCursor(e, "default"),
  onDragStart: (e: Konva.KonvaEventObject<DragEvent>) => setCursor(e, "grabbing"),
});

// Circular-arrow cursor for the rotate handle (CSS has no built-in rotate cursor).
const ROTATE_CURSOR = `url("data:image/svg+xml,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="#111" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M20 12a8 8 0 1 1-2.6-5.9"/><path d="M20 4v5h-5"/></svg>',
)}") 12 12, crosshair`;

// Text is drawn only as wide as its words (wrapping at the layer width), so the selection box hugs it.
let measurer: Konva.Text | null = null;
function naturalTextWidth(l: TextLayer, display: string, arabic: boolean): number {
  measurer ??= new Konva.Text({ wrap: "none" });
  measurer.setAttrs({
    text: display,
    fontFamily: l.fontFamily,
    fontStyle: `${l.italic ? "italic " : ""}${l.weight}`,
    fontSize: l.fontSize,
    lineHeight: l.lineHeight,
    letterSpacing: arabic ? 0 : l.letterSpacing,
  });
  return measurer.width();
}

function TextNode({ l, onSelect, onCommit }: { l: TextLayer } & NodeProps) {
  const arabic = /[\u0600-\u06FF]/.test(l.text);
  const display = l.uppercase && !arabic ? l.text.toUpperCase() : l.text;
  const natural = Math.ceil(naturalTextWidth(l, display, arabic)) + 2;
  const renderW = Math.min(l.width, natural);
  const offset = l.align === "center" ? (l.width - renderW) / 2 : l.align === "right" ? l.width - renderW : 0;

  return (
    <Text
      id={l.id}
      x={l.x + offset}
      y={l.y}
      width={renderW}
      rotation={l.rotation}
      opacity={l.opacity}
      visible={l.visible}
      draggable={!l.locked}
      text={display}
      fontFamily={l.fontFamily}
      fontStyle={`${l.italic ? "italic " : ""}${l.weight}`}
      fontSize={l.fontSize}
      fill={l.fill}
      stroke={l.strokeWidth > 0 ? l.stroke : undefined}
      strokeWidth={l.strokeWidth}
      fillAfterStrokeEnabled
      lineJoin="round"
      align={l.align}
      lineHeight={l.lineHeight}
      letterSpacing={arabic ? 0 : l.letterSpacing}
      shadowEnabled={!!l.shadow}
      shadowColor={l.shadow?.color}
      shadowBlur={l.shadow?.blur}
      shadowOffsetX={l.shadow?.x}
      shadowOffsetY={l.shadow?.y}
      onMouseDown={onSelect}
      onTouchStart={onSelect}
      onDblClick={focusText}
      onDblTap={focusText}
      {...hover(l.locked)}
      onDragEnd={(e) => {
        setCursor(e, "grab");
        onCommit(l.id, { x: round(e.target.x() - offset), y: round(e.target.y()) });
      }}
      onTransformEnd={(e) => {
        const n = e.target as Konva.Text;
        const sx = n.scaleX();
        const sy = n.scaleY();
        n.scaleX(1);
        n.scaleY(1);
        // The box now equals the text box, so it becomes the new layout box.
        const patch: Record<string, unknown> = {
          x: round(n.x()),
          y: round(n.y()),
          rotation: round(n.rotation()),
          width: round(Math.max(60, n.width() * sx)),
        };
        if (Math.abs(sy - 1) > 0.01) patch.fontSize = clamp(round(l.fontSize * sy), 16, 600);
        onCommit(l.id, patch);
      }}
    />
  );
}

function ShapeNode({ l, onSelect, onCommit }: { l: ShapeLayer } & NodeProps) {
  const common = {
    id: l.id,
    rotation: l.rotation,
    opacity: l.opacity,
    visible: l.visible,
    draggable: !l.locked,
    fill: l.fill,
    stroke: l.strokeWidth > 0 ? l.stroke : undefined,
    strokeWidth: l.strokeWidth,
    onMouseDown: onSelect,
    onTouchStart: onSelect,
    ...hover(l.locked),
  };
  if (l.shape === "ellipse") {
    return (
      <Ellipse
        {...common}
        x={l.x + l.width / 2}
        y={l.y + l.height / 2}
        radiusX={l.width / 2}
        radiusY={l.height / 2}
        onDragEnd={(e) => {
          setCursor(e, "grab");
          onCommit(l.id, { x: round(e.target.x() - l.width / 2), y: round(e.target.y() - l.height / 2) });
        }}
        onTransformEnd={(e) => {
          const n = e.target as Konva.Ellipse;
          const w = round(Math.max(20, n.radiusX() * 2 * n.scaleX()));
          const h = round(Math.max(20, n.radiusY() * 2 * n.scaleY()));
          n.scaleX(1);
          n.scaleY(1);
          onCommit(l.id, { width: w, height: h, x: round(n.x() - w / 2), y: round(n.y() - h / 2), rotation: round(n.rotation()) });
        }}
      />
    );
  }
  return (
    <Rect
      {...common}
      x={l.x}
      y={l.y}
      width={l.width}
      height={l.height}
      cornerRadius={l.radius}
      onDragEnd={(e) => {
        setCursor(e, "grab");
        onCommit(l.id, { x: round(e.target.x()), y: round(e.target.y()) });
      }}
      onTransformEnd={(e) => {
        const n = e.target as Konva.Rect;
        const w = round(Math.max(20, n.width() * n.scaleX()));
        const h = round(Math.max(20, n.height() * n.scaleY()));
        n.scaleX(1);
        n.scaleY(1);
        onCommit(l.id, { width: w, height: h, x: round(n.x()), y: round(n.y()), rotation: round(n.rotation()) });
      }}
    />
  );
}

function ImageNode({ l, onSelect, onCommit }: { l: ImageLayer } & NodeProps) {
  const img = useImg(l.src);
  const frame = l.frame ?? null;
  const fr = l.radius ?? 60;
  // A framed photo is first cropped to its shape; the sticker outline then follows that shape.
  const framed = useMemo(() => (img && frame ? renderFramed(img, frame, l.width, l.height, fr) : null), [img, frame, l.width, l.height, fr]);
  const source = framed ?? img;
  const oc = l.outline?.color;
  const ow = l.outline?.width;
  const srcW = source instanceof HTMLImageElement ? source.naturalWidth : (source?.width ?? 1);
  const outline = useMemo(
    () => (source && oc && ow ? makeOutline(source, oc, (ow * srcW) / l.width) : null),
    [source, oc, ow, srcW, l.width],
  );
  if (!img) return null;

  const commitBox = (e: Konva.KonvaEventObject<Event>) => {
    const n = e.target as Konva.Image;
    const w = round(Math.max(40, n.width() * n.scaleX()));
    const h = round(Math.max(40, n.height() * n.scaleY()));
    n.scaleX(1);
    n.scaleY(1);
    onCommit(l.id, { width: w, height: h, x: round(n.x()), y: round(n.y()), rotation: round(n.rotation()) });
  };
  const common = {
    id: l.id,
    x: l.x,
    y: l.y,
    width: l.width,
    height: l.height,
    rotation: l.rotation,
    opacity: l.opacity,
    visible: l.visible,
    draggable: !l.locked,
    onMouseDown: onSelect,
    onTouchStart: onSelect,
    ...hover(l.locked),
    onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) => {
      setCursor(e, "grab");
      onCommit(l.id, { x: round(e.target.x()), y: round(e.target.y()) });
    },
    onTransformEnd: commitBox,
  };

  if ((outline && ow) || framed) {
    return (
      <Shape
        {...common}
        sceneFunc={(ctx) => {
          if (outline && ow) ctx.drawImage(outline, -ow, -ow, l.width + 2 * ow, l.height + 2 * ow);
          ctx.drawImage(source ?? img, 0, 0, l.width, l.height);
        }}
        hitFunc={(ctx, shape) => {
          ctx.beginPath();
          ctx.rect(0, 0, l.width, l.height);
          ctx.closePath();
          ctx.fillStrokeShape(shape);
        }}
      />
    );
  }
  return <KImage {...common} image={img} />;
}

// Cover / contain image background, with optional blur and dimming.
function BgImage({ bg }: { bg: ImageBg }) {
  const img = useImg(bg.src);
  const ref = useRef<Konva.Image>(null);

  useEffect(() => {
    const n = ref.current;
    if (!n || !img) return;
    if (bg.blur > 0) {
      n.cache();
      n.filters([Konva.Filters.Blur]);
      n.blurRadius(bg.blur);
    } else {
      n.clearCache();
      n.filters([]);
    }
    n.getLayer()?.batchDraw();
  }, [img, bg.blur, bg.fit, bg.src]);

  if (!img) return null;
  const ir = bg.nw / bg.nh;
  const cr = CANVAS.w / CANVAS.h;
  if (bg.fit === "cover") {
    const cw = ir > cr ? bg.nh * cr : bg.nw;
    const ch = ir > cr ? bg.nh : bg.nw / cr;
    return (
      <KImage
        ref={ref}
        name="bg"
        image={img}
        x={0}
        y={0}
        width={CANVAS.w}
        height={CANVAS.h}
        crop={{ x: (bg.nw - cw) / 2, y: (bg.nh - ch) / 2, width: cw, height: ch }}
      />
    );
  }
  const k = Math.min(CANVAS.w / bg.nw, CANVAS.h / bg.nh);
  const w = bg.nw * k;
  const h = bg.nh * k;
  return <KImage ref={ref} name="bg" image={img} x={(CANVAS.w - w) / 2} y={(CANVAS.h - h) / 2} width={w} height={h} />;
}

function LayerNode({ l, ...rest }: { l: Layer } & NodeProps) {
  if (l.type === "text") return <TextNode l={l} {...rest} />;
  if (l.type === "shape") return <ShapeNode l={l} {...rest} />;
  return <ImageNode l={l} {...rest} />;
}

export default function CanvasStage() {
  const project = useEditor((s) => s.project);
  const selectedId = useEditor((s) => s.selectedId);
  const view = useEditor((s) => s.view);
  const select = useEditor((s) => s.select);
  const dispatch = useEditor((s) => s.dispatch);

  const coverRef = useRef<HTMLDivElement>(null);
  const trRef = useRef<Konva.Transformer>(null);
  const [width, setWidth] = useState(0);
  const [fontTick, setFontTick] = useState(0);
  const touch = useMedia("(pointer: coarse)");

  useEffect(() => {
    const el = coverRef.current;
    if (!el) return;
    const ro = new ResizeObserver(() => setWidth(el.clientWidth));
    ro.observe(el);
    setWidth(el.clientWidth);
    return () => ro.disconnect();
  }, []);

  // Load only the faces the cover uses; redraw once they are ready.
  const fontKey = project.layers
    .flatMap((l) => (l.type === "text" ? [fontSpec(l)] : []))
    .filter((v, i, a) => a.indexOf(v) === i)
    .join("|");
  useEffect(() => {
    let alive = true;
    Promise.all(fontKey.split("|").filter(Boolean).map((f) => document.fonts.load(f, "Aa أب"))).then(
      () => alive && setFontTick((t) => t + 1),
    );
    return () => {
      alive = false;
    };
  }, [fontKey]);

  const scale = width / CANVAS.w;
  const selected = project.layers.find((l) => l.id === selectedId);

  useEffect(() => {
    const tr = trRef.current;
    const stage = tr?.getStage();
    if (!tr || !stage) return;
    const node = selected && selected.visible ? stage.findOne((n: Konva.Node) => n.id() === selected.id) : null;
    tr.nodes(node ? [node] : []);
    tr.getLayer()?.batchDraw();
  }, [selected, project.layers, fontTick, scale]);

  const commit: Commit = (id, patch) => dispatch([{ op: "updateLayer", id, patch }]);
  const clearSelection = (e: Konva.KonvaEventObject<Event>) => {
    if (e.target === e.target.getStage() || e.target.name() === "bg") select(null);
  };

  const anchors =
    selected?.type === "text"
      ? ["top-left", "top-right", "bottom-left", "bottom-right", "middle-left", "middle-right"]
      : ["top-left", "top-center", "top-right", "middle-right", "middle-left", "bottom-left", "bottom-center", "bottom-right"];

  return (
    <div className="phone">
      <div className="cover" ref={coverRef} style={{ touchAction: "none" }}>
        {width > 0 && (
          <Stage
            ref={(n) => setStage(n)}
            width={width}
            height={Math.round(width * (CANVAS.h / CANVAS.w))}
            scaleX={scale}
            scaleY={scale}
            onMouseDown={clearSelection}
            onTouchStart={clearSelection}
          >
            <KLayer key={fontTick}>
              {project.bg.kind === "image" ? (
                <>
                  <Rect name="bg" x={0} y={0} width={CANVAS.w} height={CANVAS.h} fill="#111111" />
                  <BgImage bg={project.bg} />
                  {project.bg.dim > 0 && (
                    <Rect name="bg" x={0} y={0} width={CANVAS.w} height={CANVAS.h} fill={`rgba(0,0,0,${project.bg.dim})`} />
                  )}
                </>
              ) : (
                <Rect name="bg" x={0} y={0} width={CANVAS.w} height={CANVAS.h} {...bgProps(project.bg)} />
              )}
              {project.layers.map((l) => (
                <LayerNode key={l.id} l={l} onSelect={() => select(l.id)} onCommit={commit} />
              ))}
            </KLayer>
            <KLayer>
              <Transformer
                ref={trRef}
                rotateEnabled
                rotateAnchorCursor={ROTATE_CURSOR}
                enabledAnchors={anchors}
                keepRatio={selected?.type !== "shape"}
                anchorSize={touch ? 20 : 13}
                anchorCornerRadius={touch ? 6 : 4}
                anchorStroke="#7B5CFF"
                anchorFill="#ffffff"
                anchorStrokeWidth={2}
                borderStroke="#7B5CFF"
                borderStrokeWidth={2}
                rotateAnchorOffset={touch ? 38 : 28}
                padding={0}
                boundBoxFunc={(oldBox, newBox) => (newBox.width < 30 || newBox.height < 30 ? oldBox : newBox)}
              />
            </KLayer>
          </Stage>
        )}

        {view.safe &&
          ZONES.map((z) => (
            <div
              key={z.key}
              className="uz"
              style={{ left: pct(z.x, CANVAS.w), top: pct(z.y, CANVAS.h), width: pct(z.w, CANVAS.w), height: pct(z.h, CANVAS.h) }}
            >
              {z.key === "rail" ? "" : z.label}
            </div>
          ))}

        {view.grid && (
          <div className="gc">
            <div className="d" style={{ top: 0, height: pct(GRID_CROP.y, CANVAS.h) }} />
            <div className="d" style={{ bottom: 0, height: pct(GRID_CROP.y, CANVAS.h) }} />
            <div className="l" style={{ top: pct(GRID_CROP.y, CANVAS.h) }} />
            <div className="l" style={{ bottom: pct(GRID_CROP.y, CANVAS.h) }} />
            <span style={{ top: `calc(${pct(GRID_CROP.y, CANVAS.h)} + 6px)` }}>3:4 profile crop</span>
          </div>
        )}
      </div>
    </div>
  );
}
