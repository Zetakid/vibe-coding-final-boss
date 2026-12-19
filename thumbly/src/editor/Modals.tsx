"use client";

/* eslint-disable @next/next/no-img-element -- previews are canvas data URLs, not optimisable assets */

import { useEffect, useMemo, useState } from "react";
import { ArrowFatDown, Check, CheckCircle, Eyes, Fire, Heart, Lightning, Star, Warning, X, XCircle, type Icon } from "@phosphor-icons/react";
import { findIssues } from "./checks";
import { imageLayer, textLayer } from "./layers";
import Refine from "./Refine";
import { downloadUrl, exportCover, fileSlug, previewImage, renderLayer } from "./stage";
import { useEditor } from "./store";
import { TEMPLATES } from "./templates";

type PreviewView = "cover" | "grid" | "phone";

// A clean look at the whole cover: full size, in a feed-style profile grid, and at real phone size.
function PreviewBody() {
  const project = useEditor((s) => s.project);
  const [view, setView] = useState<PreviewView>("cover");
  const [appUi, setAppUi] = useState(false);
  const full = useMemo(() => previewImage(false), [project]); // eslint-disable-line react-hooks/exhaustive-deps
  const crop = useMemo(() => previewImage(true), [project]); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <>
      <div className="seg wide">
        {([["cover", "Cover"], ["grid", "Profile grid"], ["phone", "Phone size"]] as const).map(([id, label]) => (
          <button key={id} aria-pressed={view === id} onClick={() => setView(id)}>{label}</button>
        ))}
      </div>

      {view === "cover" && (
        <div className="pv-stage">
          <div className="pv-phone">
            {full && <img src={full} alt="Your cover" />}
            {appUi && (
              <div className="pv-ui" aria-hidden>
                <div className="pv-top"><i /><b>Reels</b><i /></div>
                <div className="pv-rail"><i /><i /><i /><i /></div>
                <div className="pv-cap"><span className="av" /><div><b /><b /></div></div>
              </div>
            )}
          </div>
          <button className="chip" aria-pressed={appUi} onClick={() => setAppUi(!appUi)}>Show app UI over it</button>
        </div>
      )}

      {view === "grid" && (
        <div className="pv-profile">
          <div className="pv-head"><span className="av" /><div><b /><b /></div></div>
          <div className="pv-grid">
            {Array.from({ length: 9 }, (_, i) =>
              i === 1 ? (
                crop && <img key={i} className="me" src={crop} alt="Your cover in the profile grid" />
              ) : (
                <span key={i} className={`ph ph${i % 4}`} />
              ),
            )}
          </div>
          <p className="small hint">Instagram shows the middle 3:4 of your cover on the profile grid.</p>
        </div>
      )}

      {view === "phone" && (
        <div className="pv-feed">
          {[false, true].map((gray) => (
            <div key={String(gray)} className="pv-row">
              {full && <img src={full} alt="" style={gray ? { filter: "grayscale(1)" } : undefined} />}
              <div className="lines"><b /><b /><b /></div>
              <small>{gray ? "Black & white" : "Real size"}</small>
            </div>
          ))}
          <p className="small hint">Can you still read it? If not, make the text bigger or add an outline.</p>
        </div>
      )}
    </>
  );
}

type IconSticker = { id: string; Icon: Icon; color: string; outline: string };

// Vector stickers: every device draws them the same, unlike emoji.
const ICON_STICKERS: IconSticker[] = [
  { id: "fire", Icon: Fire, color: "#FF7A2F", outline: "#FFFFFF" },
  { id: "star", Icon: Star, color: "#FFD83D", outline: "#111111" },
  { id: "arrow", Icon: ArrowFatDown, color: "#FFFFFF", outline: "#111111" },
  { id: "eyes", Icon: Eyes, color: "#FFFFFF", outline: "#111111" },
  { id: "bolt", Icon: Lightning, color: "#FFD83D", outline: "#111111" },
  { id: "check", Icon: CheckCircle, color: "#36D9A0", outline: "#FFFFFF" },
  { id: "cross", Icon: XCircle, color: "#E5352B", outline: "#FFFFFF" },
  { id: "heart", Icon: Heart, color: "#FF6BB5", outline: "#FFFFFF" },
];
const WORD_STICKERS = ["NEW", "FREE", "WOW", "TIP"];

// Serialises the icon already drawn in the button into a crisp SVG image layer with a sticker outline.
function iconSticker(button: HTMLElement, st: IconSticker) {
  const svg = button.querySelector("svg");
  if (!svg) return null;
  const clone = svg.cloneNode(true) as SVGElement;
  clone.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  clone.setAttribute("width", "512");
  clone.setAttribute("height", "512");
  clone.setAttribute("fill", st.color);
  const src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(clone));
  return { ...imageLayer(src, 512, 512), name: st.id[0].toUpperCase() + st.id.slice(1), width: 360, height: 360, x: 360, y: 780, outline: { color: st.outline, width: 22 } };
}

function Shell({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);
  return (
    <div className="scrim" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="modal" role="dialog" aria-modal="true" aria-label={title}>
        <div className="modal-head">
          <h3>{title}</h3>
          <button className="btn sm" onClick={onClose} aria-label="Close"><X weight="bold" size={16} /></button>
        </div>
        {children}
      </div>
    </div>
  );
}

type LayerFormat = "png" | "jpg" | "webp";
const SIZES: [number | null, string][] = [[null, "Original"], [2048, "2048 px"], [1080, "1080 px"], [512, "512 px"]];

// Export either the whole cover, or just the selected layer (e.g. a photo cropped to a circle or heart).
function ExportBody({ onClose }: { onClose: () => void }) {
  const project = useEditor((s) => s.project);
  const selectedId = useEditor((s) => s.selectedId);
  const startScope = useEditor((s) => s.exportScope);
  const showToast = useEditor((s) => s.showToast);
  const layer = project.layers.find((l) => l.id === selectedId);

  const [scope, setScope] = useState<"cover" | "layer">(startScope === "layer" && layer ? "layer" : "cover");
  const [format, setFormat] = useState<"png" | "jpg">("png");
  const [full, setFull] = useState(true);
  const [crop, setCrop] = useState(false);
  const [lFormat, setLFormat] = useState<LayerFormat>("png");
  const [longEdge, setLongEdge] = useState<number | null>(null);
  const [preview, setPreview] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const issues = useMemo(() => findIssues(project), [project]);

  // What "own resolution" means: a photo's real pixels; framed photos are drawn at 1.5x; text and shapes at 2x.
  const spec = (l: NonNullable<typeof layer>, edge: number | null, f: LayerFormat) => ({
    id: l.id,
    format: f,
    longEdge: edge,
    native: l.type === "image" ? (l.frame ? 1.5 : Math.min(4, Math.max(1, l.naturalWidth / l.width))) : 2,
    pad: l.type === "image" && l.outline ? l.outline.width : 0,
  });

  // A live preview of just that layer.
  useEffect(() => {
    if (scope !== "layer" || !layer) return;
    let alive = true;
    renderLayer({ ...spec(layer, 420, "png") }).then((u) => alive && setPreview(u));
    return () => {
      alive = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [scope, project]);

  const go = async () => {
    if (scope === "layer" && layer) {
      setSaving(true);
      try {
        const url = await renderLayer(spec(layer, longEdge, lFormat));
        if (!url) return showToast("Could not render that layer.");
        downloadUrl(url, `${fileSlug(project.name)}-${fileSlug(layer.name)}.${lFormat}`);
        showToast("Saved just that layer.");
        onClose();
      } finally {
        setSaving(false);
      }
      return;
    }
    if (!full && !crop) return showToast("Pick at least one size.");
    if (full) exportCover({ format, crop34: false, name: project.name });
    if (crop) setTimeout(() => exportCover({ format, crop34: true, name: project.name }), 250);
    showToast("Saved. Post it and watch the taps.");
    onClose();
  };

  return (
    <>
      <div className="seg wide" role="group" aria-label="What to export">
        <button aria-pressed={scope === "cover"} onClick={() => setScope("cover")}>Whole cover</button>
        <button aria-pressed={scope === "layer"} disabled={!layer} onClick={() => setScope("layer")}>
          {layer ? `Just “${layer.name}”` : "Selected layer"}
        </button>
      </div>
      {!layer && scope === "cover" && <p className="small hint">Select a photo or any layer first to export only that.</p>}

      {scope === "layer" && layer ? (
        <>
          <div className="ex-preview">{preview ? <img src={preview} alt={`${layer.name} on its own`} /> : <span className="small">Rendering…</span>}</div>
          <div className="seg wide" role="group" aria-label="Format">
            {(["png", "webp", "jpg"] as const).map((f) => (
              <button key={f} aria-pressed={lFormat === f} onClick={() => setLFormat(f)}>{f.toUpperCase()}</button>
            ))}
          </div>
          <div className="chips left-chips">
            {SIZES.map(([edge, label]) => (
              <button key={label} className="chip" aria-pressed={longEdge === edge} onClick={() => setLongEdge(edge)}>{label}</button>
            ))}
          </div>
          <p className="small hint">
            {lFormat === "jpg" ? "JPG has no transparency, so the corners become white. Use PNG or WebP to keep them clear." : "Corners stay transparent. The image is trimmed to the shape."}
          </p>
        </>
      ) : (
        <>
          <div className="seg wide">
            {(["png", "jpg"] as const).map((f) => (
              <button key={f} aria-pressed={format === f} onClick={() => setFormat(f)}>{f.toUpperCase()}</button>
            ))}
          </div>
          <div className="chips left-chips">
            <button className="chip" aria-pressed={full} onClick={() => setFull(!full)}>9:16 · 1080×1920</button>
            <button className="chip" aria-pressed={crop} onClick={() => setCrop(!crop)}>3:4 profile crop</button>
          </div>
          <h4 className="sub">Pre-flight</h4>
          {!issues.length && <div className="chk ok"><i><Check weight="bold" size={12} /></i>Nothing under the Instagram UI, text is readable</div>}
          {issues.map((i, n) => (
            <div key={n} className="chk wn"><i><Warning weight="fill" size={12} /></i>{i.message}</div>
          ))}
        </>
      )}
      <div className="modal-actions">
        <button className="btn pri" onClick={go} disabled={saving}>{saving ? "Saving…" : "Download"}</button>
        <button className="btn" onClick={onClose}>Keep editing</button>
      </div>
    </>
  );
}

export default function Modals() {
  const modal = useEditor((s) => s.modal);
  const open = useEditor((s) => s.openModal);
  const dispatch = useEditor((s) => s.dispatch);
  const showToast = useEditor((s) => s.showToast);
  const close = () => open(null);

  if (modal === "refine") return <Refine onClose={close} />;

  if (modal === "preview") return <Shell title="Preview" onClose={close}><PreviewBody /></Shell>;

  if (modal === "export") return <Shell title="Export" onClose={close}><ExportBody onClose={close} /></Shell>;

  if (modal === "templates")
    return (
      <Shell title="Start from a look" onClose={close}>
        <div className="tplgrid">
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              className="tplcard"
              onClick={() => {
                dispatch([{ op: "replaceProject", project: t.build() }]);
                showToast(`${t.name} loaded`, true);
                close();
              }}
            >
              <span className="thumb" style={{ background: t.thumb }} />
              <b>{t.name}</b>
              <small>{t.tag}</small>
            </button>
          ))}
        </div>
      </Shell>
    );

  if (modal === "stickers")
    return (
      <Shell title="Stickers" onClose={close}>
        <h4 className="sub">Shapes</h4>
        <div className="stkgrid">
          {ICON_STICKERS.map((st) => (
            <button
              key={st.id}
              className="stk"
              aria-label={st.id}
              style={{ background: st.color === "#FFFFFF" ? "#111111" : undefined }}
              onClick={(e) => {
                const layer = iconSticker(e.currentTarget, st);
                if (layer) dispatch([{ op: "addLayer", layer }]);
                close();
              }}
            >
              <st.Icon weight="fill" size={38} color={st.color} />
            </button>
          ))}
        </div>
        <h4 className="sub">Badges</h4>
        <div className="stkgrid">
          {WORD_STICKERS.map((w) => (
            <button
              key={w}
              className="stk word"
              onClick={() => {
                dispatch([{ op: "addLayer", layer: textLayer({ name: w, text: w, x: 290, y: 820, width: 500, fontSize: 170, fill: "#FFD83D", rotation: -8 }) }]);
                close();
              }}
            >
              {w}
            </button>
          ))}
        </div>
      </Shell>
    );

  return null;
}
