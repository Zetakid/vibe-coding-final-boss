"use client";

import { useEffect, useState } from "react";
import { ArrowsInSimple, ArrowsOutSimple } from "@phosphor-icons/react";
import { addPhotoFile, prepareAssets } from "./actions";
import CanvasStage from "./CanvasStage";
import { PromptBar, ToastView, Toolbar, TopBar, ViewChips } from "./Chrome";
import Modals from "./Modals";
import { BackgroundPanel, CheckPanel, LayersPanel, PropertiesPanel } from "./Panels";
import { newId } from "./layers";
import { useEditor } from "./store";
import { useMedia } from "./useMedia";
import { buildTemplate } from "./templates";

type Tab = "style" | "layers" | "check" | "ask";
type Sheet = "closed" | "half" | "full";
const TABS: [Tab, string][] = [["style", "Style"], ["layers", "Layers"], ["check", "Check"], ["ask", "Ask"]];

export default function Editor() {
  const view = useEditor((s) => s.view);
  const [tab, setTab] = useState<Tab>("style");
  const [sheet, setSheet] = useState<Sheet>("half");
  const mobile = useMedia("(max-width: 820px)");

  // ?t=template-id starts a fresh cover from that template.
  useEffect(() => {
    const t = new URLSearchParams(window.location.search).get("t");
    if (t) {
      useEditor.getState().reset(buildTemplate(t));
      const base = process.env.NEXT_PUBLIC_BASE_PATH ?? ""; // set when deployed under a sub-path (GitHub Pages)
      window.history.replaceState(null, "", `${base}/editor${base ? "/" : ""}`);
    }
    void prepareAssets();
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const st = useEditor.getState();
      if (st.modal) return; // dialogs (like the cutout editor) handle their own keys
      const el = e.target as HTMLElement;
      const typing = el instanceof Element && !!el.closest("input, textarea, select, [contenteditable]");
      const mod = e.metaKey || e.ctrlKey;
      const k = e.key.toLowerCase();

      if (mod && (k === "z" || k === "y")) {
        e.preventDefault();
        if (k === "y" || e.shiftKey) st.redo();
        else st.undo();
        return;
      }
      if (typing) return;

      const id = st.selectedId;
      const layer = st.project.layers.find((l) => l.id === id);
      if (k === "escape") st.select(null);
      if (!id || !layer) return;

      if (mod && k === "d") {
        e.preventDefault();
        st.dispatch([{ op: "duplicateLayer", id, newId: newId() }]);
      } else if (k === "delete" || k === "backspace") {
        e.preventDefault();
        st.dispatch([{ op: "removeLayer", id }]);
      } else if (k.startsWith("arrow") && !layer.locked) {
        e.preventDefault();
        const d = e.shiftKey ? 10 : 1;
        const patch = { x: layer.x + (k === "arrowright" ? d : k === "arrowleft" ? -d : 0), y: layer.y + (k === "arrowdown" ? d : k === "arrowup" ? -d : 0) };
        st.dispatch([{ op: "updateLayer", id, patch }], { key: `nudge-${id}` });
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  // On phones, picking something on the cover opens the sheet on its style controls.
  useEffect(
    () =>
      useEditor.subscribe((s, prev) => {
        if ((s.selectedId && s.selectedId !== prev.selectedId) || s.bgFocus !== prev.bgFocus) {
          setSheet((v) => (v === "closed" ? "half" : v));
          setTab((t) => (t === "ask" && s.bgFocus === prev.bgFocus ? t : "style"));
        }
      }),
    [],
  );

  // Paste a screenshot or drop an image anywhere: it becomes a photo, with a one-tap "use as background".
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      if (e.target instanceof Element && e.target.closest("input, textarea, select")) return;
      const file = [...(e.clipboardData?.files ?? [])].find((f) => f.type.startsWith("image/"));
      if (!file) return;
      e.preventDefault();
      addPhotoFile(file, { offerBackground: true });
    };
    const onDrop = (e: DragEvent) => {
      const file = [...(e.dataTransfer?.files ?? [])].find((f) => f.type.startsWith("image/"));
      e.preventDefault();
      if (file) addPhotoFile(file, { offerBackground: true });
    };
    const onOver = (e: DragEvent) => e.preventDefault();
    window.addEventListener("paste", onPaste);
    window.addEventListener("drop", onDrop);
    window.addEventListener("dragover", onOver);
    return () => {
      window.removeEventListener("paste", onPaste);
      window.removeEventListener("drop", onDrop);
      window.removeEventListener("dragover", onOver);
    };
  }, []);

  return (
    <div className={`editor app${view.safe ? " safe" : ""}${view.grid ? " grid" : ""}${view.gray ? " gray" : ""}`}>
      <TopBar />
      <Toolbar />
      <div className="stagewrap">
        <CanvasStage />
        <ViewChips />
        {!mobile && <PromptBar />}
      </div>
      <aside className="right" data-p={tab} data-sheet={sheet}>
        <div className="sheet-head">
          <div className="sheet-bar">
            <button className="sheet-grip" aria-label={sheet === "closed" ? "Open panel" : "Close panel"} onClick={() => setSheet(sheet === "closed" ? "half" : sheet === "full" ? "half" : "closed")}>
              <span />
            </button>
            <button className="sheet-size" aria-label={sheet === "full" ? "Shrink panel" : "Expand panel"} onClick={() => setSheet(sheet === "full" ? "half" : "full")}>
              {sheet === "full" ? <ArrowsInSimple weight="bold" size={18} /> : <ArrowsOutSimple weight="bold" size={18} />}
            </button>
          </div>
          <div className="mtabs" role="tablist">
            {TABS.map(([id, label]) => (
              <button
                key={id}
                role="tab"
                aria-selected={tab === id}
                data-mobile-only={id === "ask" ? "" : undefined}
                onClick={() => {
                  setTab(id);
                  setSheet((v) => (v === "closed" ? "half" : v));
                }}
              >
                {label}
              </button>
            ))}
          </div>
        </div>
        {mobile && tab === "ask" && (
          <div className="ask-wrap">
            <PromptBar />
          </div>
        )}
        <PropertiesPanel />
        <BackgroundPanel />
        <LayersPanel />
        <CheckPanel />
      </aside>
      <ToastView />
      <Modals />
    </div>
  );
}
