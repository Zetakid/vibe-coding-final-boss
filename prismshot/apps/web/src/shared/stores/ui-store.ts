"use client";

import { create } from "zustand";

/**
 * Which canvas gesture a pointer-down on the frame produces. `"select"` is the
 * default (click = select, drag on empty canvas = marquee). `"arrow"` arms a
 * one-shot draw-to-create gesture for the line/arrow tool — set by the
 * toolbar, cleared automatically after one line is drawn or on Escape.
 */
export type CanvasTool = "select" | "arrow";

/** Selection & edit-mode — pure UI state: never persisted, never in undo history. */
export interface UiState {
  /** Every selected element id, in selection order. Last item is the "primary" selection. */
  selectedIds: string[];
  editingId: string | null;
  activeTool: CanvasTool;

  /** Replace the selection. `additive` (shift/cmd-click) toggles membership instead. */
  select: (id: string | null, additive?: boolean) => void;
  /** Replace the selection with an exact set, e.g. from a marquee drag. */
  selectMany: (ids: string[]) => void;
  edit: (id: string | null) => void;
  clear: () => void;
  setActiveTool: (tool: CanvasTool) => void;
}

export const useUiStore = create<UiState>()((set, get) => ({
  selectedIds: [],
  editingId: null,
  activeTool: "select",

  select: (id, additive = false) => {
    if (id === null) {
      set({ selectedIds: [], editingId: null });
      return;
    }
    if (additive) {
      const { selectedIds } = get();
      const next = selectedIds.includes(id)
        ? selectedIds.filter((sid) => sid !== id)
        : [...selectedIds, id];
      set({ selectedIds: next, editingId: null });
      return;
    }
    set({ selectedIds: [id], editingId: null });
  },

  selectMany: (ids) => set({ selectedIds: ids, editingId: null }),

  edit: (editingId) => set({ editingId, selectedIds: editingId ? [editingId] : get().selectedIds }),

  clear: () => set({ selectedIds: [], editingId: null }),

  setActiveTool: (tool) => set({ activeTool: tool }),
}));

/** The single element single-target actions (apply template, advanced code editor) act on. */
export function primarySelectedId(s: Pick<UiState, "selectedIds">): string | null {
  return s.selectedIds.at(-1) ?? null;
}

export function isSelected(s: Pick<UiState, "selectedIds">, id: string): boolean {
  return s.selectedIds.includes(id);
}
