"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowCounterClockwise, ArrowUUpLeft, ArrowUUpRight, CircleHalf, Cursor, DownloadSimple, FrameCorners,
  Eye, GridFour, Image as ImageIcon, Palette, Shapes, SquaresFour, Sticker, TextT,
} from "@phosphor-icons/react";
import { parsePrompt } from "./prompt";
import { addPhotoFile, runCutout } from "./actions";
import { shapeLayer, textLayer } from "./layers";
import { useEditor, type ViewKey } from "./store";

export function TopBar() {
  const name = useEditor((s) => s.project.name);
  const canUndo = useEditor((s) => s.past.length > 0);
  const canRedo = useEditor((s) => s.future.length > 0);
  const { dispatch, undo, redo, openModal } = useEditor.getState();
  return (
    <div className="top">
      <Link href="/" className="logo">thumbly</Link>
      <input
        className="name"
        aria-label="Project name"
        value={name}
        onChange={(e) => dispatch([{ op: "rename", name: e.target.value }], { key: "rename" })}
      />
      <span className="sp" />
      <button className="btn sm icon" aria-label="Undo" disabled={!canUndo} onClick={undo}><ArrowUUpLeft weight="bold" size={20} /></button>
      <button className="btn sm icon" aria-label="Redo" disabled={!canRedo} onClick={redo}><ArrowUUpRight weight="bold" size={20} /></button>
      <button className="btn sm hide-m" onClick={() => openModal("templates")}><SquaresFour weight="bold" size={16} /> Templates</button>
      <button className="btn sm icon-m" aria-label="Preview" onClick={() => openModal("preview")}><Eye weight="bold" size={18} /><span className="lbl"> Preview</span></button>
      <button className="btn sm pri" onClick={() => useEditor.getState().openExport("cover")}><DownloadSimple weight="bold" size={16} /> Export</button>
    </div>
  );
}

export function Toolbar() {
  const fileRef = useRef<HTMLInputElement>(null);

  const addText = () => {
    const l = textLayer({ name: "Text", text: "NEW TEXT", y: 760, fontSize: 200 });
    useEditor.getState().dispatch([{ op: "addLayer", layer: l }]);
    setTimeout(() => document.getElementById("prop-text")?.focus(), 60);
  };
  const addShape = () =>
    useEditor.getState().dispatch([{ op: "addLayer", layer: shapeLayer({ x: 240, y: 900, width: 600, height: 240 }) }]);

  const onFile = async (file?: File) => {
    if (!file) return;
    await addPhotoFile(file);
    if (fileRef.current) fileRef.current.value = "";
  };

  return (
    <div className="left" role="toolbar" aria-label="Tools">
      <button className="tool on" aria-label="Select"><Cursor weight="fill" size={22} />Select</button>
      <button className="tool" onClick={addText}><TextT weight="bold" size={22} />Text</button>
      <button className="tool" onClick={() => fileRef.current?.click()}><ImageIcon weight="bold" size={22} />Photo</button>
      <button className="tool" onClick={addShape}><Shapes weight="bold" size={22} />Shape</button>
      <button className="tool" onClick={() => useEditor.getState().openModal("stickers")}><Sticker weight="bold" size={22} />Stickers</button>
      <button className="tool" onClick={() => useEditor.getState().openModal("templates")}><Palette weight="bold" size={22} />Looks</button>
      <input ref={fileRef} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
    </div>
  );
}

export function ViewChips() {
  const view = useEditor((s) => s.view);
  const toggle = useEditor((s) => s.toggleView);
  const chips: [ViewKey, string, React.ReactNode][] = [
    ["safe", "Safe zones", <FrameCorners key="s" weight="bold" size={16} />],
    ["grid", "Grid crop", <GridFour key="g" weight="bold" size={16} />],
    ["gray", "B&W", <CircleHalf key="b" weight="bold" size={16} />],
  ];
  return (
    <div className="chips">
      {chips.map(([k, label, icon]) => (
        <button key={k} className="chip" aria-pressed={view[k]} onClick={() => toggle(k)}>
          {icon}
          {label}
        </button>
      ))}
    </div>
  );
}

const SUGGESTIONS = ["Bigger", "Orange", "Move up", "Neon", "Center", "Add outline", "Remove background"];

export function PromptBar() {
  const [text, setText] = useState("");
  const selectedName = useEditor((s) => s.project.layers.find((l) => l.id === s.selectedId)?.name);

  const run = (value: string) => {
    const st = useEditor.getState();
    const r = parsePrompt(value, st.project, st.selectedId);
    if (r.ok && r.action === "removeBackground") {
      const sel = st.project.layers.find((l) => l.id === st.selectedId);
      const img = sel?.type === "image" ? sel : [...st.project.layers].reverse().find((l) => l.type === "image");
      if (!img) st.showToast("Add a photo first, then I can remove its background.");
      else {
        st.select(img.id);
        runCutout(img.id);
        setText("");
      }
      return;
    }
    if (r.ok) {
      st.dispatch(r.ops);
      st.showToast(r.message, true);
      setText("");
    } else {
      st.showToast(r.message);
    }
  };

  return (
    <>
      <div className="bubble">
        <span className="ctx">{selectedName ?? "Cover"}</span>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && run(text)}
          placeholder="Make it bigger…"
          aria-label="Tell me what to change"
          enterKeyHint="send"
        />
        <button className="btn sm pri" onClick={() => run(text)}>Do it</button>
      </div>
      <div className="chips sugg">
        {SUGGESTIONS.map((s) => (
          <button key={s} className="chip" onClick={() => run(s)}>{s}</button>
        ))}
      </div>
    </>
  );
}

export function ToastView() {
  const toast = useEditor((s) => s.toast);
  const clear = useEditor((s) => s.clearToast);
  const undo = useEditor((s) => s.undo);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(clear, 3800);
    return () => clearTimeout(t);
  }, [toast, clear]);
  if (!toast) return null;
  return (
    <div className="toast" role="status" aria-live="polite">
      <span>{toast.msg}</span>
      {toast.action && (
        <button
          onClick={() => {
            toast.action?.run();
            clear();
          }}
        >
          {toast.action.label}
        </button>
      )}
      {toast.canUndo && (
        <button
          onClick={() => {
            undo();
            clear();
          }}
        >
          <ArrowCounterClockwise weight="bold" size={14} /> Undo
        </button>
      )}
    </div>
  );
}
