"use client";

import { useMemo, useRef, useState } from "react";
import {
  Circle, CheckCircle, ClipboardText, Copy, DotsSixVertical, DownloadSimple, Eye, EyeSlash, Heart, Hexagon, ImageSquare, Lock, LockOpen, PaintBrush, Rectangle, Scissors, Square, Star,
  TextAlignCenter, TextAlignLeft, TextAlignRight, TextT, Trash, UploadSimple, WarningCircle,
} from "@phosphor-icons/react";
import { findIssues } from "./checks";
import { Collapsible, Field, Slider, Stepper, Swatches } from "./controls";
import FontPicker from "./FontPicker";
import { BG_PRESETS, TEXT_PRESETS, bgCss } from "./presets";
import { bgFromFile, bgFromLayer, imageFromClipboard, runCutout } from "./actions";
import { FRAMES, frameGeometry } from "./frames";
import { newId } from "./layers";
import { useEditor } from "./store";
import { useSrc } from "./useSrc";
import type { Bg, Frame, ImageLayer, Layer, ShapeLayer, TextLayer } from "./types";

const upd = (id: string, patch: Record<string, unknown>, key?: string) =>
  useEditor.getState().dispatch([{ op: "updateLayer", id, patch }], key ? { key: `${key}-${id}` } : undefined);

function LayerThumb({ l }: { l: Layer }) {
  const url = useSrc(l.type === "image" ? l.src : undefined);
  return (
    <span
      className="t"
      style={
        l.type === "image"
          ? { backgroundImage: url ? `url(${url})` : undefined, backgroundSize: "cover", backgroundPosition: "center" }
          : { background: l.fill }
      }
    >
      {l.type === "text" ? <TextT weight="bold" size={14} /> : null}
    </span>
  );
}

// The cover background shown as the bottom row of the layer list.
function BgRowThumb({ bg }: { bg: Bg }) {
  const url = useSrc(bg.kind === "image" ? bg.src : undefined);
  const style: React.CSSProperties =
    bg.kind === "image"
      ? { backgroundImage: url ? `url(${url})` : undefined, backgroundSize: "cover", backgroundPosition: "center" }
      : { background: bgCss(bg) };
  return <span className="t" style={style} />;
}

function BgThumb({ src }: { src: string }) {
  const url = useSrc(src);
  return <div className="thumbbar" style={{ backgroundImage: url ? `url(${url})` : undefined }} aria-hidden />;
}

function LayerActions({ l }: { l: Layer }) {
  const dispatch = useEditor.getState().dispatch;
  return (
    <div className="actions">
      <button className="btn sm" onClick={() => dispatch([{ op: "duplicateLayer", id: l.id, newId: newId() }])}><Copy weight="bold" size={16} /> Duplicate</button>
      <button className="btn sm" onClick={() => dispatch([{ op: "removeLayer", id: l.id }])}><Trash weight="bold" size={16} /> Delete</button>
    </div>
  );
}

const presetSample = (id: string): React.CSSProperties => {
  const p = TEXT_PRESETS.find((x) => x.id === id)!.patch;
  return {
    fontFamily: p.fontFamily,
    fontWeight: p.weight,
    fontStyle: p.italic ? "italic" : "normal",
    color: p.fill,
    WebkitTextStroke: p.strokeWidth ? `1px ${p.stroke}` : undefined,
    textShadow: p.shadow ? `${p.shadow.x / 5}px ${p.shadow.y / 5}px ${p.shadow.blur / 4}px ${p.shadow.color}` : undefined,
    background: id === "neon" ? "#0b1020" : id === "marker" ? "linear-gradient(transparent 55%, #FFD83D 55%)" : undefined,
  };
};

type TextTab = "font" | "color" | "styles";
const TEXT_TABS: [TextTab, string][] = [["font", "Font"], ["color", "Color"], ["styles", "Styles"]];

function TextProps({ l }: { l: TextLayer }) {
  const [tab, setTab] = useState<TextTab>("font");
  return (
    <>
      <textarea
        id="prop-text"
        className="ta"
        rows={2}
        aria-label="Text"
        value={l.text}
        onChange={(e) => upd(l.id, { text: e.target.value }, "text")}
      />
      <div className="subtabs" role="tablist" aria-label="Text options">
        {TEXT_TABS.map(([id, label]) => (
          <button key={id} role="tab" aria-selected={tab === id} onClick={() => setTab(id)}>{label}</button>
        ))}
      </div>

      {tab === "font" && (
        <>
          <FontPicker layer={l} onChange={(patch) => upd(l.id, patch)} />
          <div className="inline-row">
            <Stepper label="Font size" value={l.fontSize} step={10} min={24} max={600} onChange={(n) => upd(l.id, { fontSize: n }, "size")} />
            <div className="seg">
              {(["left", "center", "right"] as const).map((a) => (
                <button key={a} aria-pressed={l.align === a} onClick={() => upd(l.id, { align: a })} aria-label={`Align ${a}`}>
                  {a === "left" ? <TextAlignLeft weight="bold" size={18} /> : a === "center" ? <TextAlignCenter weight="bold" size={18} /> : <TextAlignRight weight="bold" size={18} />}
                </button>
              ))}
            </div>
            <button className="chip" aria-pressed={l.uppercase} onClick={() => upd(l.id, { uppercase: !l.uppercase })}>CAPS</button>
          </div>
        </>
      )}

      {tab === "color" && (
        <>
          <Field label="Fill">
            <Swatches value={l.fill} onPick={(c) => upd(l.id, { fill: c })} />
          </Field>
          <Field label="Outline">
            <Slider label="Outline width" value={l.strokeWidth} min={0} max={50} onChange={(n) => upd(l.id, { strokeWidth: n }, "stroke")} />
          </Field>
          {l.strokeWidth > 0 && (
            <Field label="Outline color">
              <Swatches value={l.stroke} onPick={(c) => upd(l.id, { stroke: c })} colors={["#111111", "#FFFFFF", "#FFD83D", "#7B5CFF"]} />
            </Field>
          )}
          <div className="row">
            <span>Shadow</span>
            <button className="chip" aria-pressed={!!l.shadow} onClick={() => upd(l.id, { shadow: l.shadow ? null : { color: "#111111", blur: 0, x: 10, y: 12 } })}>
              {l.shadow ? "On" : "Off"}
            </button>
          </div>
          <Field label="Opacity">
            <Slider label="Opacity" value={Math.round(l.opacity * 100)} min={10} max={100} onChange={(n) => upd(l.id, { opacity: n / 100 }, "opacity")} />
          </Field>
        </>
      )}

      {tab === "styles" && (
        <div className="pre">
          {TEXT_PRESETS.map((p) => (
            <button key={p.id} className="tile" title={p.label} onClick={() => upd(l.id, p.patch)}>
              <span style={presetSample(p.id)}>{p.id === "arabic" ? "عربي" : p.id === "script" ? "Ab" : "Aa"}</span>
              <small>{p.label}</small>
            </button>
          ))}
        </div>
      )}
    </>
  );
}

function ShapeProps({ l }: { l: ShapeLayer }) {
  return (
    <>
      <Field label="Fill">
        <Swatches value={l.fill} onPick={(c) => upd(l.id, { fill: c })} />
      </Field>
      <Field label="Outline">
        <Slider label="Outline width" value={l.strokeWidth} min={0} max={40} onChange={(n) => upd(l.id, { strokeWidth: n }, "stroke")} />
      </Field>
      {l.shape === "rect" && (
        <Field label="Corners">
          <Slider label="Corner radius" value={l.radius} min={0} max={200} onChange={(n) => upd(l.id, { radius: n }, "radius")} />
        </Field>
      )}
      <Field label="Opacity">
        <Slider label="Opacity" value={Math.round(l.opacity * 100)} min={10} max={100} onChange={(n) => upd(l.id, { opacity: n / 100 }, "opacity")} />
      </Field>
    </>
  );
}

const RoundedIcon = ({ size = 20 }: { size?: number }) => (
  <svg width={size} height={size} viewBox="0 0 256 256" fill="none" stroke="currentColor" strokeWidth="24" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <rect x="40" y="40" width="176" height="176" rx="56" />
  </svg>
);

const frameIcon = (id: Frame | null) => {
  const p = { weight: "bold" as const, size: 20 };
  switch (id) {
    case "rounded": return <RoundedIcon />;
    case "square": return <Square {...p} />;
    case "circle": return <Circle {...p} />;
    case "heart": return <Heart {...p} />;
    case "star": return <Star {...p} />;
    case "hexagon": return <Hexagon {...p} />;
    default: return <Rectangle {...p} />;
  }
};

function ImageProps({ l }: { l: ImageLayer }) {
  const processing = useEditor((s) => s.processing);
  const busy = processing?.id === l.id;
  const vector = l.src.startsWith("data:image/svg"); // stickers: nothing to cut out
  return (
    <>
      <div className="frames" role="group" aria-label="Crop shape">
        {FRAMES.map((f) => (
          <button
            key={f.label}
            className="frame-btn"
            aria-pressed={(l.frame ?? null) === f.id}
            title={f.label}
            aria-label={f.label}
            onClick={() => upd(l.id, frameGeometry(l, f.id))}
          >
            {frameIcon(f.id)}
          </button>
        ))}
      </div>
      {l.frame === "rounded" && (
        <Field label="Corners">
          <Slider label="Corner radius" value={l.radius ?? 60} min={10} max={300} onChange={(n) => upd(l.id, { radius: n }, "radius")} />
        </Field>
      )}
      {!vector && (
        <>
          {!l.cutout && (
            <button className="btn cutbtn" disabled={!!processing} onClick={() => runCutout(l.id)}>
              <Scissors weight="bold" size={18} /> Remove background
            </button>
          )}
          <button className="btn sm wide" style={{ marginTop: 0 }} disabled={!!processing} onClick={() => useEditor.getState().openModal("refine")}>
            <PaintBrush weight="bold" size={16} /> {l.cutout ? "Refine cutout" : "Select area to keep"}
          </button>
          <p className="small hint">
            {l.cutout ? (
              <><CheckCircle weight="fill" size={16} className="ic-inline" /> Cutout done. Refine it, or Undo to bring the background back.</>
            ) : (
              "Auto works best on people. Select by hand to keep or remove any area on any photo."
            )}
          </p>
        </>
      )}
      {busy && processing && (
        <div className="prog" role="progressbar" aria-valuenow={processing.pct} aria-valuemin={0} aria-valuemax={100}>
          <i style={{ width: `${processing.pct}%` }} />
          <span>{processing.label}</span>
        </div>
      )}

      <div className="row">
        <span>Sticker outline</span>
        <button
          className="chip"
          aria-pressed={!!l.outline}
          onClick={() => upd(l.id, { outline: l.outline ? null : { color: "#FFFFFF", width: 28 } })}
        >
          {l.outline ? "On" : "Off"}
        </button>
      </div>
      {l.outline && (
        <>
          <Field label="Outline colour">
            <Swatches
              value={l.outline.color}
              onPick={(c) => upd(l.id, { outline: { ...l.outline!, color: c } })}
              colors={["#FFFFFF", "#111111", "#FFD83D", "#FF6BB5", "#7B5CFF"]}
            />
          </Field>
          <Field label="Outline size">
            <Slider
              label="Outline size"
              value={l.outline.width}
              min={6}
              max={80}
              onChange={(n) => upd(l.id, { outline: { ...l.outline!, width: n } }, "outline")}
            />
          </Field>
        </>
      )}
      <Field label="Opacity">
        <Slider label="Opacity" value={Math.round(l.opacity * 100)} min={10} max={100} onChange={(n) => upd(l.id, { opacity: n / 100 }, "opacity")} />
      </Field>
      <button className="btn sm wide" onClick={() => useEditor.getState().openExport("layer")}><DownloadSimple weight="bold" size={16} /> Export this photo only</button>
      <button className="btn sm wide" onClick={() => bgFromLayer(l.id)}><ImageSquare weight="bold" size={16} /> Use as background</button>
    </>
  );
}

export function PropertiesPanel() {
  const l = useEditor((s) => s.project.layers.find((x) => x.id === s.selectedId));
  return (
    <div className="card" data-p="style">
      {l ? <h4>{l.type} <span>{l.name}</span></h4> : <p className="empty">Tap something on the cover to edit it, or add a layer below.</p>}
      {l?.type === "text" && <TextProps l={l} />}
      {l?.type === "shape" && <ShapeProps l={l} />}
      {l?.type === "image" && <ImageProps l={l} />}
      {l && <LayerActions l={l} />}
    </div>
  );
}

export function BackgroundPanel() {
  const bg = useEditor((s) => s.project.bg);
  const dispatch = useEditor((s) => s.dispatch);
  const fileRef = useRef<HTMLInputElement>(null);
  const current = JSON.stringify(bg);
  const nothingSelected = useEditor((s) => s.selectedId === null);
  const bgCardOpen = useEditor((s) => s.bgCardOpen);
  const set = (patch: Record<string, unknown>, key?: string) =>
    bg.kind === "image" && dispatch([{ op: "setBackground", bg: { ...bg, ...patch } }], key ? { key } : undefined);

  return (
    <Collapsible title="Background" hint={bg.kind} dataP="style" defaultOpen={nothingSelected} open={bgCardOpen ?? nothingSelected} onToggle={(v) => useEditor.setState({ bgCardOpen: v })}>
      <div className="bgs">
        {BG_PRESETS.map((b) => (
          <button
            key={b.id}
            aria-label={`Background ${b.id}`}
            aria-pressed={JSON.stringify(b.bg) === current}
            style={{ background: bgCss(b.bg) }}
            onClick={() => dispatch([{ op: "setBackground", bg: b.bg }])}
          />
        ))}
      </div>

      <div className="actions">
        <button className="btn sm" onClick={() => fileRef.current?.click()}><UploadSimple weight="bold" size={16} /> Upload image</button>
        <button
          className="btn sm"
          onClick={async () => {
            const f = await imageFromClipboard();
            if (f) bgFromFile(f);
          }}
        >
          <ClipboardText weight="bold" size={16} /> Paste
        </button>
      </div>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => { const f = e.target.files?.[0]; if (f) bgFromFile(f); e.target.value = ""; }} />

      {bg.kind === "image" && (
        <>
          <BgThumb src={bg.src} />
          <div className="row">
            <span>Fit</span>
            <div className="seg">
              {(["cover", "contain"] as const).map((f) => (
                <button key={f} aria-pressed={bg.fit === f} onClick={() => set({ fit: f })}>{f === "cover" ? "Fill" : "Fit"}</button>
              ))}
            </div>
          </div>
          <Field label="Blur">
            <Slider label="Background blur" value={bg.blur} min={0} max={40} onChange={(n) => set({ blur: n }, "bg-blur")} />
          </Field>
          <Field label="Darken">
            <Slider label="Background darken" value={Math.round(bg.dim * 100)} min={0} max={80} onChange={(n) => set({ dim: n / 100 }, "bg-dim")} />
          </Field>
          <button className="btn sm wide" onClick={() => dispatch([{ op: "setBackground", bg: BG_PRESETS[0].bg }])}>Remove image</button>
        </>
      )}
      <p className="small hint">Tip: click the cover and press ⌘/Ctrl+V to paste a screenshot, or drop an image on it.</p>
    </Collapsible>
  );
}

export function LayersPanel() {
  const layers = useEditor((s) => s.project.layers);
  const project = useEditor((s) => s.project);
  const selectedId = useEditor((s) => s.selectedId);
  const select = useEditor((s) => s.select);
  const dispatch = useEditor((s) => s.dispatch);
  const flagged = useMemo(() => new Set(findIssues(project).map((i) => i.layerId)), [project]);

  // Drag a row by its grip to reorder. The list is shown top layer first, so display index 0 is the top.
  const rows = useRef<Array<HTMLDivElement | null>>([]);
  const startY = useRef(0);
  const [drag, setDrag] = useState<{ id: string; from: number; dy: number; to: number } | null>(null);
  const list = [...layers].reverse();

  // Where the dragged row would land: how many of the *other* rows sit above the pointer.
  const landing = (y: number, from: number) => {
    let above = 0;
    rows.current.forEach((el, i) => {
      if (!el || i === from) return;
      const r = el.getBoundingClientRect();
      if (y > r.top + r.height / 2) above++;
    });
    return above;
  };

  const onDown = (e: React.PointerEvent<HTMLButtonElement>, id: string, from: number) => {
    e.preventDefault();
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      /* capture is a nicety; dragging still works without it */
    }
    startY.current = e.clientY;
    select(id);
    setDrag({ id, from, dy: 0, to: from });
  };
  const onMove = (e: React.PointerEvent) => {
    if (drag) setDrag({ ...drag, dy: e.clientY - startY.current, to: landing(e.clientY, drag.from) });
  };
  const onUp = () => {
    if (drag && drag.to !== drag.from) dispatch([{ op: "reorder", id: drag.id, to: layers.length - 1 - drag.to }]);
    setDrag(null);
  };

  return (
    <div className="card" data-p="layers">
      <h4>Layers <span>{layers.length + 1}</span></h4>
      {list.map((l, i) => {
        const dragging = drag?.id === l.id;
        // Position among the other rows, to draw the drop line in the right gap.
        const k = drag && !dragging ? (i < drag.from ? i : i - 1) : -1;
        const before = drag && !dragging && k === drag.to;
        const after = drag && !dragging && drag.to === list.length - 1 && k === list.length - 2;
        return (
          <div
            key={l.id}
            ref={(el) => {
              rows.current[i] = el;
            }}
            className={`lay${l.id === selectedId ? " on" : ""}${dragging ? " dragging" : ""}${before ? " drop-before" : ""}${after ? " drop-after" : ""}`}
            style={dragging ? { transform: `translateY(${drag!.dy}px)` } : undefined}
          >
            <button
              className="grip"
              aria-label={`Reorder ${l.name}. Drag, or use the up and down arrow keys.`}
              onPointerDown={(e) => onDown(e, l.id, i)}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={() => setDrag(null)}
              onKeyDown={(e) => {
                if (e.key === "ArrowUp" || e.key === "ArrowDown") {
                  e.preventDefault();
                  dispatch([{ op: "reorder", id: l.id, to: e.key === "ArrowUp" ? "up" : "down" }]);
                }
              }}
            >
              <DotsSixVertical weight="bold" size={18} />
            </button>
            <button className="lay-main" onClick={() => select(l.id)}>
              <LayerThumb l={l} />
              <span className="n">{l.name}</span>
              {flagged.has(l.id) && <span className="w" title="Overlaps a safe zone or hard to read" />}
            </button>
            <button className="mini" aria-label={l.visible ? "Hide" : "Show"} onClick={() => dispatch([{ op: "updateLayer", id: l.id, patch: { visible: !l.visible } }])}>{l.visible ? <Eye weight="bold" size={18} /> : <EyeSlash weight="bold" size={18} />}</button>
            <button className="mini" aria-label={l.locked ? "Unlock" : "Lock"} onClick={() => dispatch([{ op: "updateLayer", id: l.id, patch: { locked: !l.locked } }])}>{l.locked ? <Lock weight="fill" size={18} /> : <LockOpen weight="bold" size={18} />}</button>
          </div>
        );
      })}
      <div className={`lay bg-row${selectedId === null ? " on" : ""}`}>
        <span className="grip-gap" aria-hidden />
        <button className="lay-main" onClick={() => useEditor.getState().openBackground()}>
          <BgRowThumb bg={project.bg} />
          <span className="n" title={`Background (${project.bg.kind})`}>Background</span>
        </button>
        <span className="pin" title="The background always stays at the bottom" aria-label="Always at the bottom">
          <Lock weight="fill" size={16} />
        </span>
      </div>
      {!layers.length && <p className="empty">Add text, a photo or a shape to build on this background.</p>}
    </div>
  );
}

export function CheckPanel() {
  const project = useEditor((s) => s.project);
  const dispatch = useEditor((s) => s.dispatch);
  const issues = useMemo(() => findIssues(project), [project]);
  return (
    <div className="card" data-p="check">
      <h4>Check <span>{issues.length ? `${issues.length} to fix` : "all clear"}</span></h4>
      {!issues.length && (
        <div className="score"><b><CheckCircle weight="fill" size={26} /></b><div><strong>Looks good</strong><div className="small">Nothing under the Instagram UI, text is readable.</div></div></div>
      )}
      {issues.map((i, n) => (
        <div key={n} className="score warn">
          <b><WarningCircle weight="fill" size={26} /></b>
          <div>
            <strong>{i.message}</strong>
            {i.fix && (
              <div className="small">
                <button className="linkbtn" onClick={() => dispatch([{ op: "updateLayer", id: i.layerId, patch: i.fix! }])}>Fix it</button>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
