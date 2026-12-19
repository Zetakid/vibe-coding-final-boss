import { create } from "zustand";
import { applyPatches, enablePatches, produceWithPatches, type Patch } from "immer";
import { applyOp } from "./ops";
import { buildTemplate } from "./templates";
import type { Op, Project } from "./types";

enablePatches();

const KEY = "thumbly:project";
const HISTORY_LIMIT = 100;
const COALESCE_MS = 900;

type Entry = { patches: Patch[]; inverse: Patch[]; key?: string; t: number };
type Toast = { id: number; msg: string; canUndo: boolean; action?: { label: string; run: () => void } };
export type Processing = { id: string; label: string; pct: number };
export type Modal = null | "export" | "templates" | "stickers" | "preview" | "refine";
export type ViewKey = "safe" | "grid" | "gray";

type State = {
  project: Project;
  selectedId: string | null;
  past: Entry[];
  future: Entry[];
  view: Record<ViewKey, boolean>;
  toast: Toast | null;
  modal: Modal;
  processing: Processing | null;
  exportScope: "cover" | "layer"; // what the export dialog starts on
  openExport: (scope: "cover" | "layer") => void;
  bgCardOpen: boolean | null; // null = open automatically when nothing is selected
  bgFocus: number; // bumps when the Background layer row is tapped
  openBackground: () => void;
  setProcessing: (p: Processing | null) => void;
  dispatch: (ops: Op[], opts?: { key?: string }) => void;
  undo: () => void;
  redo: () => void;
  reset: (p: Project) => void;
  select: (id: string | null) => void;
  toggleView: (k: ViewKey) => void;
  showToast: (msg: string, canUndo?: boolean, action?: Toast["action"]) => void;
  clearToast: () => void;
  openModal: (m: Modal) => void;
};

function loadInitial(): Project {
  if (typeof window !== "undefined") {
    try {
      const raw = localStorage.getItem(KEY);
      if (raw) {
        const p = JSON.parse(raw) as Project;
        if (p && Array.isArray(p.layers) && p.bg) return p;
      }
    } catch {
      /* ignore corrupt or blocked storage */
    }
  }
  return buildTemplate("stop-doing");
}

const validSelection = (p: Project, id: string | null) => (id && p.layers.some((l) => l.id === id) ? id : null);

export const useEditor = create<State>((set, get) => ({
  project: loadInitial(),
  selectedId: null,
  past: [],
  future: [],
  view: { safe: false, grid: false, gray: false },
  toast: null,
  modal: null,
  processing: null,
  exportScope: "cover",
  openExport: (exportScope) => set({ exportScope, modal: "export" }),
  bgCardOpen: null,
  bgFocus: 0,
  openBackground: () => set((s) => ({ selectedId: null, bgCardOpen: true, bgFocus: s.bgFocus + 1 })),
  setProcessing: (processing) => set({ processing }),

  dispatch(ops, opts) {
    const s = get();
    const replace = ops.find((o): o is Extract<Op, { op: "replaceProject" }> => o.op === "replaceProject");
    const [next, patches, inverse] = replace
      ? produceWithPatches(s.project, () => replace.project)
      : produceWithPatches(s.project, (d) => {
          for (const op of ops) applyOp(d, op);
          d.updatedAt = Date.now();
        });
    if (!patches.length) return;

    let selectedId = s.selectedId;
    for (const op of ops) {
      if (op.op === "addLayer") selectedId = op.layer.id;
      else if (op.op === "duplicateLayer") selectedId = op.newId;
      else if (op.op === "replaceProject") selectedId = null;
    }

    const now = Date.now();
    const last = s.past[s.past.length - 1];
    let past: Entry[];
    if (opts?.key && last && last.key === opts.key && now - last.t < COALESCE_MS) {
      const merged: Entry = { patches: [...last.patches, ...patches], inverse: [...inverse, ...last.inverse], key: opts.key, t: now };
      past = [...s.past.slice(0, -1), merged];
    } else {
      past = [...s.past, { patches, inverse, key: opts?.key, t: now }].slice(-HISTORY_LIMIT);
    }
    set({ project: next, selectedId: validSelection(next, selectedId), past, future: [] });
  },

  undo() {
    const s = get();
    const e = s.past[s.past.length - 1];
    if (!e) return;
    const project = applyPatches(s.project, e.inverse);
    set({ project, past: s.past.slice(0, -1), future: [e, ...s.future], selectedId: validSelection(project, s.selectedId) });
  },

  redo() {
    const s = get();
    const e = s.future[0];
    if (!e) return;
    const project = applyPatches(s.project, e.patches);
    set({ project, past: [...s.past, { ...e, key: undefined }], future: s.future.slice(1), selectedId: validSelection(project, s.selectedId) });
  },

  reset: (project) => set({ project, selectedId: null, past: [], future: [] }),
  select: (selectedId) => set({ selectedId }),
  toggleView: (k) => set((s) => ({ view: { ...s.view, [k]: !s.view[k] } })),
  showToast: (msg, canUndo = false, action) => set({ toast: { id: Date.now(), msg, canUndo, action } }),
  clearToast: () => set({ toast: null }),
  openModal: (modal) => set({ modal }),
}));

// Autosave (debounced). Stop-gap: localStorage. IndexedDB comes with the asset pipeline.
if (typeof window !== "undefined") {
  let timer: ReturnType<typeof setTimeout> | undefined;
  useEditor.subscribe((s, prev) => {
    if (s.project === prev.project) return;
    clearTimeout(timer);
    timer = setTimeout(() => {
      try {
        localStorage.setItem(KEY, JSON.stringify(s.project));
      } catch {
        useEditor.getState().showToast("Storage is full. Export your cover to keep it.");
      }
    }, 500);
  });
}
