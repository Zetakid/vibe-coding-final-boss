"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowUUpLeft, ArrowUUpRight, Check, Eraser, Lasso, MagicWand, PaintBrush, X } from "@phosphor-icons/react";
import { commitCutout, originalOf } from "./actions";
import { resolveSrc } from "./assets";
import { composeCutout, maskCanvasFromAlpha } from "./compose";
import { predictMask } from "./cutout";
import { loadImage } from "./image";
import { useEditor } from "./store";

type Mode = "keep" | "erase";
type Tool = "brush" | "lasso";
type View = "overlay" | "result";
type Pt = { x: number; y: number };

const WORK_MAX = 1200; // the mask is edited at this size; the result is applied at full size
const HISTORY = 25;

const alphaOf = (c: HTMLCanvasElement) => {
  const d = c.getContext("2d")!.getImageData(0, 0, c.width, c.height).data;
  const a = new Uint8Array(c.width * c.height);
  for (let i = 0; i < a.length; i++) a[i] = d[i * 4 + 3];
  return a;
};
const setAlpha = (c: HTMLCanvasElement, a: Uint8Array) => {
  const ctx = c.getContext("2d")!;
  const img = ctx.createImageData(c.width, c.height);
  for (let i = 0; i < a.length; i++) img.data[i * 4 + 3] = a[i];
  ctx.putImageData(img, 0, 0);
};
const newCanvas = (w: number, h: number) => {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  return c;
};

// Everything the pointer handlers and redraw touch lives here, so strokes never trigger React renders.
type Engine = {
  img: HTMLImageElement;
  orig: { src: string; w: number; h: number };
  work: HTMLCanvasElement; // the photo at working size
  mask: HTMLCanvasElement; // alpha = keep amount
  tint: HTMLCanvasElement;
  cut: HTMLCanvasElement;
  checker: CanvasPattern | null;
  w: number;
  h: number;
  initial: Uint8Array;
  hist: Uint8Array[];
  future: Uint8Array[];
  drawing: boolean;
  last: Pt | null;
  lasso: Pt[];
  cursor: Pt | null;
};

export default function Refine({ onClose }: { onClose: () => void }) {
  const [layerId] = useState(() => useEditor.getState().selectedId);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const eng = useRef<Engine | null>(null);
  const raf = useRef(0);

  const [ready, setReady] = useState(false);
  const [error, setError] = useState("");
  const [mode, setMode] = useState<Mode>("erase");
  const [tool, setTool] = useState<Tool>("brush");
  const [view, setView] = useState<View>("overlay");
  const [size, setSize] = useState(40); // brush diameter in on-screen px
  const [busy, setBusy] = useState("");
  const [saving, setSaving] = useState(false);
  const [, bump] = useState(0); // re-render for undo/redo button state
  // Latest control values for the pointer handlers.
  const live = useRef({ mode, tool, view, size });
  useEffect(() => {
    live.current = { mode, tool, view, size };
    queue();
  });

  function queue() {
    if (raf.current) return;
    raf.current = requestAnimationFrame(() => {
      raf.current = 0;
      redraw();
    });
  }

  function redraw() {
    const e = eng.current;
    const c = canvasRef.current;
    if (!e || !c) return;
    const ctx = c.getContext("2d")!;
    ctx.clearRect(0, 0, e.w, e.h);

    if (live.current.view === "overlay") {
      ctx.drawImage(e.work, 0, 0);
      // Red where the mask removes the photo.
      const t = e.tint.getContext("2d")!;
      t.globalCompositeOperation = "source-over";
      t.clearRect(0, 0, e.w, e.h);
      t.fillStyle = "rgba(255, 40, 80, 0.62)";
      t.fillRect(0, 0, e.w, e.h);
      t.globalCompositeOperation = "destination-out";
      t.drawImage(e.mask, 0, 0);
      ctx.drawImage(e.tint, 0, 0);
    } else {
      if (e.checker) {
        ctx.fillStyle = e.checker;
        ctx.fillRect(0, 0, e.w, e.h);
      }
      const k = e.cut.getContext("2d")!;
      k.globalCompositeOperation = "source-over";
      k.clearRect(0, 0, e.w, e.h);
      k.drawImage(e.work, 0, 0);
      k.globalCompositeOperation = "destination-in";
      k.drawImage(e.mask, 0, 0);
      ctx.drawImage(e.cut, 0, 0);
    }

    const unit = c.width / (c.getBoundingClientRect().width || c.width); // canvas px per screen px
    if (e.lasso.length > 1) {
      ctx.save();
      ctx.beginPath();
      e.lasso.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
      ctx.fillStyle = live.current.mode === "keep" ? "rgba(54, 217, 160, 0.3)" : "rgba(255, 40, 80, 0.3)";
      ctx.fill();
      ctx.setLineDash([8 * unit, 6 * unit]);
      ctx.lineWidth = 2.5 * unit;
      ctx.strokeStyle = "#111";
      ctx.stroke();
      ctx.restore();
    }
    if (live.current.tool === "brush" && e.cursor) {
      const r = (live.current.size / 2) * unit;
      ctx.save();
      ctx.beginPath();
      ctx.arc(e.cursor.x, e.cursor.y, r, 0, Math.PI * 2);
      ctx.lineWidth = 3 * unit;
      ctx.strokeStyle = "#fff";
      ctx.stroke();
      ctx.lineWidth = 1.5 * unit;
      ctx.strokeStyle = live.current.mode === "keep" ? "#0a8f63" : "#d0123a";
      ctx.stroke();
      ctx.restore();
    }
  }

  // Load the photo and the current mask.
  useEffect(() => {
    let alive = true;
    (async () => {
      const layer = useEditor.getState().project.layers.find((l) => l.id === layerId);
      if (!layer || layer.type !== "image") throw new Error("Select a photo first.");
      const orig = originalOf(layer);
      const img = await loadImage(await resolveSrc(orig.src));
      const s = Math.min(1, WORK_MAX / Math.max(img.naturalWidth, img.naturalHeight));
      const w = Math.round(img.naturalWidth * s);
      const h = Math.round(img.naturalHeight * s);

      const work = newCanvas(w, h);
      work.getContext("2d")!.drawImage(img, 0, 0, w, h);
      const mask = newCanvas(w, h);
      const mctx = mask.getContext("2d")!;
      if (layer.mask) mctx.drawImage(await loadImage(await resolveSrc(layer.mask)), 0, 0, w, h);
      else {
        mctx.fillStyle = "#000";
        mctx.fillRect(0, 0, w, h); // nothing removed yet
      }

      const sq = newCanvas(24, 24);
      const q = sq.getContext("2d")!;
      q.fillStyle = "#fff";
      q.fillRect(0, 0, 24, 24);
      q.fillStyle = "#dcd4c4";
      q.fillRect(0, 0, 12, 12);
      q.fillRect(12, 12, 12, 12);

      if (!alive) return;
      const c = canvasRef.current!;
      c.width = w;
      c.height = h;
      eng.current = {
        img, orig: { src: orig.src, w: img.naturalWidth, h: img.naturalHeight }, work, mask,
        tint: newCanvas(w, h), cut: newCanvas(w, h), checker: c.getContext("2d")!.createPattern(sq, "repeat"),
        w, h, initial: alphaOf(mask), hist: [], future: [], drawing: false, last: null, lasso: [], cursor: null,
      };
      setReady(true);
      queue();
    })().catch((e) => alive && setError(e instanceof Error ? e.message : "Could not open the photo."));
    return () => {
      alive = false;
      cancelAnimationFrame(raf.current);
      raf.current = 0; // otherwise queue() thinks a redraw is still pending and never schedules another
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const snapshot = () => {
    const e = eng.current!;
    e.hist.push(alphaOf(e.mask));
    if (e.hist.length > HISTORY) e.hist.shift();
    e.future = [];
    bump((n) => n + 1);
  };
  const undo = () => {
    const e = eng.current;
    const prev = e?.hist.pop();
    if (!e || !prev) return;
    e.future.push(alphaOf(e.mask));
    setAlpha(e.mask, prev);
    bump((n) => n + 1);
    queue();
  };
  const redo = () => {
    const e = eng.current;
    const next = e?.future.pop();
    if (!e || !next) return;
    e.hist.push(alphaOf(e.mask));
    setAlpha(e.mask, next);
    bump((n) => n + 1);
    queue();
  };

  const fillAll = (keep: boolean) => {
    const e = eng.current;
    if (!e) return;
    snapshot();
    const ctx = e.mask.getContext("2d")!;
    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, e.w, e.h);
    if (keep) {
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, e.w, e.h);
    }
    queue();
  };
  const reset = () => {
    const e = eng.current;
    if (!e) return;
    snapshot();
    setAlpha(e.mask, e.initial);
    queue();
  };
  const auto = async () => {
    const e = eng.current;
    if (!e || busy) return;
    try {
      setBusy("Getting ready…");
      const { data, w, h } = await predictMask(e.orig.src, (_p, label) => setBusy(label));
      snapshot();
      const ctx = e.mask.getContext("2d")!;
      ctx.globalCompositeOperation = "source-over";
      ctx.clearRect(0, 0, e.w, e.h);
      ctx.drawImage(maskCanvasFromAlpha(data, w, h), 0, 0, e.w, e.h);
      queue();
    } catch (err) {
      useEditor.getState().showToast(`Couldn't detect the person. ${err instanceof Error ? err.message : ""}`.trim());
    } finally {
      setBusy("");
    }
  };

  const point = (ev: React.PointerEvent): Pt => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: ((ev.clientX - r.left) * eng.current!.w) / r.width, y: ((ev.clientY - r.top) * eng.current!.h) / r.height };
  };
  const unitNow = () => {
    const c = canvasRef.current!;
    return c.width / (c.getBoundingClientRect().width || c.width);
  };

  // Paint a segment onto the mask: source-over restores, destination-out removes. A little shadow feathers the edge.
  const stroke = (a: Pt, b: Pt) => {
    const e = eng.current!;
    const r = (live.current.size / 2) * unitNow();
    const ctx = e.mask.getContext("2d")!;
    ctx.save();
    ctx.globalCompositeOperation = live.current.mode === "keep" ? "source-over" : "destination-out";
    ctx.strokeStyle = "#000";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = r * 2;
    ctx.shadowColor = "#000";
    ctx.shadowBlur = r * 0.35;
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x + 0.01, b.y);
    ctx.stroke();
    ctx.restore();
  };

  const fillPolygon = (pts: Pt[]) => {
    const e = eng.current!;
    const ctx = e.mask.getContext("2d")!;
    ctx.save();
    ctx.globalCompositeOperation = live.current.mode === "keep" ? "source-over" : "destination-out";
    ctx.fillStyle = "#000";
    ctx.shadowColor = "#000";
    ctx.shadowBlur = 2 * unitNow();
    ctx.beginPath();
    pts.forEach((p, i) => (i ? ctx.lineTo(p.x, p.y) : ctx.moveTo(p.x, p.y)));
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  };

  const onDown = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    if (!e || ev.button > 0) return;
    ev.preventDefault();
    try {
      ev.currentTarget.setPointerCapture(ev.pointerId);
    } catch {
      /* optional */
    }
    snapshot();
    const p = point(ev);
    e.drawing = true;
    e.cursor = p;
    if (live.current.tool === "brush") {
      e.last = p;
      stroke(p, p);
    } else e.lasso = [p];
    queue();
  };
  const onMove = (ev: React.PointerEvent<HTMLCanvasElement>) => {
    const e = eng.current;
    if (!e) return;
    const p = point(ev);
    e.cursor = p;
    if (e.drawing) {
      if (live.current.tool === "brush" && e.last) {
        stroke(e.last, p);
        e.last = p;
      } else if (live.current.tool === "lasso") e.lasso.push(p);
    }
    queue();
  };
  const onUp = () => {
    const e = eng.current;
    if (!e || !e.drawing) return;
    e.drawing = false;
    if (live.current.tool === "lasso" && e.lasso.length > 2) fillPolygon(e.lasso);
    e.lasso = [];
    e.last = null;
    queue();
  };

  useEffect(() => {
    const onKey = (ev: KeyboardEvent) => {
      const mod = ev.metaKey || ev.ctrlKey;
      if (ev.key === "Escape") onClose();
      else if (mod && ev.key.toLowerCase() === "z") {
        ev.preventDefault();
        if (ev.shiftKey) redo();
        else undo();
      } else if (mod && ev.key.toLowerCase() === "y") {
        ev.preventDefault();
        redo();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const done = async () => {
    const e = eng.current;
    if (!e || !layerId || saving) return;
    setSaving(true);
    try {
      const out = await composeCutout(e.img, e.img.naturalWidth, e.img.naturalHeight, e.mask);
      if (!out) {
        useEditor.getState().showToast("Nothing is kept yet. Paint or lasso the part you want to keep.");
        return;
      }
      if (await commitCutout(layerId, out, e.orig)) {
        useEditor.getState().showToast("Cutout updated", true);
        onClose();
      }
    } catch (err) {
      useEditor.getState().showToast(`Couldn't save the cutout. ${err instanceof Error ? err.message : ""}`.trim());
    } finally {
      setSaving(false);
    }
  };

  const e = eng.current;
  return (
    <div className="scrim refine-scrim">
      <div className="modal refine" role="dialog" aria-modal="true" aria-label="Refine cutout">
        <div className="modal-head">
          <h3>Refine cutout</h3>
          <button className="btn sm" onClick={onClose} aria-label="Close"><X weight="bold" size={16} /></button>
        </div>

        <div className="rf-bar">
          <div className="seg" role="group" aria-label="What to do">
            <button className="erase" aria-pressed={mode === "erase"} onClick={() => setMode("erase")}><Eraser weight="bold" size={16} /> Remove</button>
            <button className="keep" aria-pressed={mode === "keep"} onClick={() => setMode("keep")}><PaintBrush weight="bold" size={16} /> Keep</button>
          </div>
          <div className="seg" role="group" aria-label="Tool">
            <button aria-pressed={tool === "brush"} onClick={() => setTool("brush")}><PaintBrush weight="bold" size={16} /> Brush</button>
            <button aria-pressed={tool === "lasso"} onClick={() => setTool("lasso")}><Lasso weight="bold" size={16} /> Lasso</button>
          </div>
          {tool === "brush" && (
            <label className="rf-size">
              <span>Size</span>
              <input className="rng" type="range" min={8} max={160} value={size} aria-label="Brush size" onChange={(ev) => setSize(Number(ev.target.value))} />
            </label>
          )}
          <button className="btn sm icon" aria-label="Undo" disabled={!e || !e.hist.length} onClick={undo}><ArrowUUpLeft weight="bold" size={18} /></button>
          <button className="btn sm icon" aria-label="Redo" disabled={!e || !e.future.length} onClick={redo}><ArrowUUpRight weight="bold" size={18} /></button>
          <div className="seg" role="group" aria-label="View">
            <button aria-pressed={view === "overlay"} onClick={() => setView("overlay")}>Overlay</button>
            <button aria-pressed={view === "result"} onClick={() => setView("result")}>Result</button>
          </div>
        </div>

        <div className="rf-actions">
          <button className="btn sm" disabled={!ready || !!busy} onClick={auto}><MagicWand weight="bold" size={16} /> Find person</button>
          <button className="btn sm" disabled={!ready} onClick={() => fillAll(true)}>Keep all</button>
          <button className="btn sm" disabled={!ready} onClick={() => fillAll(false)}>Remove all</button>
          <button className="btn sm" disabled={!ready} onClick={reset}>Reset</button>
          {busy && <span className="rf-busy">{busy}</span>}
        </div>

        <div className="rf-stage">
          {error ? (
            <p className="empty">{error}</p>
          ) : (
            <canvas
              ref={canvasRef}
              className="rf-canvas"
              style={{ cursor: tool === "brush" ? "none" : "crosshair", visibility: ready ? "visible" : "hidden" }}
              onPointerDown={onDown}
              onPointerMove={onMove}
              onPointerUp={onUp}
              onPointerCancel={onUp}
              onPointerLeave={() => {
                if (eng.current) eng.current.cursor = null;
                queue();
              }}
            />
          )}
          {!ready && !error && <p className="empty">Opening your photo…</p>}
        </div>

        <p className="small hint rf-help">
          {mode === "erase" ? "Paint over what you want gone." : "Paint over what you want to bring back."} Red shows what will be removed. Switch to Lasso to circle a whole area.
        </p>
        <div className="modal-actions">
          <button className="btn pri" onClick={done} disabled={!ready || saving}><Check weight="bold" size={16} /> {saving ? "Saving…" : "Done"}</button>
          <button className="btn" onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
}
