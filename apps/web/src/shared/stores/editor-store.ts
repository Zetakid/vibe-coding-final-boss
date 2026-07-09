"use client";

import { temporal } from "zundo";
import { create } from "zustand";
import { persist } from "zustand/middleware";

import {
  coerceToScene,
  DEFAULT_SCENE,
  makeSlide,
  type AnimationPreset,
  type CanvasSpec,
  type CodeSnippetStyle,
  type SceneDoc,
  type SceneElement,
  type Slide,
} from "@/entities/scene";
import { detectLanguageFromFilename, type Background, type TemplateStyle } from "@/entities/snippet";
import type { HighlightKeyframe, RevealMode } from "@/shared/lib/animation";

export interface EditorState {
  doc: SceneDoc;
  activeSlideId: string;

  // slides
  setActiveSlide: (id: string) => void;
  addSlide: () => void;
  removeSlide: (id: string) => void;
  moveSlide: (id: string, dir: -1 | 1) => void;
  setNotes: (slideId: string, notes: string) => void;

  // animation timeline
  setRevealMode: (slideId: string, mode: RevealMode) => void;
  addHighlightKeyframe: (slideId: string, keyframe: HighlightKeyframe) => void;
  removeHighlightKeyframe: (slideId: string, at: number) => void;
  applyAnimationPreset: (preset: AnimationPreset) => void;

  // elements
  addElement: (el: SceneElement) => void;
  updateElement: (elementId: string, patch: Partial<SceneElement>) => void;
  updateCodeSnippet: (elementId: string, patch: Partial<CodeSnippetStyle>) => void;
  setCodeTitle: (elementId: string, title: string) => void;
  removeElement: (elementId: string) => void;
  removeElements: (elementIds: string[]) => void;
  /** Move a set of elements by the same (dx, dy) — used for group drags. */
  moveElements: (elementIds: string[], dx: number, dy: number) => void;

  // z-order
  bringToFront: (elementIds: string[]) => void;
  sendToBack: (elementIds: string[]) => void;
  bringForward: (elementId: string) => void;
  sendBackward: (elementId: string) => void;

  // canvas
  setCanvas: (patch: Partial<CanvasSpec>) => void;
  /** Updates the *active slide's* background — each slide has its own. */
  setBackground: (patch: Partial<Background>) => void;
  /** Copies the active slide's current background onto every other slide. */
  applyBackgroundToAllSlides: () => void;

  applyTemplate: (style: TemplateStyle, codeElementId?: string | null) => void;
  loadScene: (scene: SceneDoc) => void;
  reset: () => void;
}

let lastEditAt = 0;
function groupBursts<T extends (...args: never[]) => void>(fn: T, ms: number): T {
  return ((...args: never[]) => {
    const now = Date.now();
    const startOfBurst = now - lastEditAt > ms;
    lastEditAt = now;
    if (startOfBurst) fn(...args);
  }) as T;
}

/** Test hook: forget burst timing so the next edit starts a fresh undo step. */
export function resetHistoryGrouping(): void {
  lastEditAt = 0;
}

function mapSlide(doc: SceneDoc, slideId: string, fn: (s: Slide) => Slide): SceneDoc {
  return { ...doc, slides: doc.slides.map((s) => (s.id === slideId ? fn(s) : s)) };
}

function mapElement(slide: Slide, elementId: string, fn: (e: SceneElement) => SceneElement): Slide {
  return { ...slide, elements: slide.elements.map((e) => (e.id === elementId ? fn(e) : e)) };
}

function mapElements(doc: SceneDoc, slideId: string, fn: (elements: SceneElement[]) => SceneElement[]): SceneDoc {
  return mapSlide(doc, slideId, (sl) => ({ ...sl, elements: fn(sl.elements) }));
}

/** Reassigns z so `ids` end up contiguously on top (or bottom), preserving their relative order. */
function restack(elements: SceneElement[], ids: string[], toFront: boolean): SceneElement[] {
  const idSet = new Set(ids);
  if (idSet.size === 0) return elements;
  const zs = elements.map((e) => e.z);
  const base = toFront ? Math.max(0, ...zs) : Math.min(0, ...zs);
  const moving = elements.filter((e) => idSet.has(e.id)).sort((a, b) => a.z - b.z);
  const nextZ = new Map(
    moving.map((e, i) => [e.id, toFront ? base + i + 1 : base - moving.length + i]),
  );
  return elements.map((e) => (nextZ.has(e.id) ? { ...e, z: nextZ.get(e.id)! } : e));
}

/** Swaps z with the next element up/down in stacking order (no-op at the top/bottom). */
function restackStep(elements: SceneElement[], id: string, step: 1 | -1): SceneElement[] {
  const sorted = [...elements].sort((a, b) => a.z - b.z);
  const i = sorted.findIndex((e) => e.id === id);
  const j = i + step;
  if (i < 0 || j < 0 || j >= sorted.length) return elements;
  const a = sorted[i]!;
  const b = sorted[j]!;
  return elements.map((e) => (e.id === a.id ? { ...e, z: b.z } : e.id === b.id ? { ...e, z: a.z } : e));
}

export const useEditorStore = create<EditorState>()(
  persist(
    temporal(
      (set, get) => ({
        doc: DEFAULT_SCENE,
        activeSlideId: DEFAULT_SCENE.slides[0]!.id,

        setActiveSlide: (activeSlideId) => set({ activeSlideId }),

        addSlide: () =>
          set((s) => {
            // New slides start with a copy of the active slide's background
            // (rather than always resetting to some fixed default) so a new
            // slide visually matches its neighbor until you deliberately
            // change it — each slide's background is otherwise independent.
            const current = activeSlide(s);
            const slide = makeSlide(undefined, current.background);
            return { doc: { ...s.doc, slides: [...s.doc.slides, slide] }, activeSlideId: slide.id };
          }),

        removeSlide: (id) =>
          set((s) => {
            if (s.doc.slides.length <= 1) return s;
            const slides = s.doc.slides.filter((sl) => sl.id !== id);
            return {
              doc: { ...s.doc, slides },
              activeSlideId: s.activeSlideId === id ? slides[0]!.id : s.activeSlideId,
            };
          }),

        moveSlide: (id, dir) =>
          set((s) => {
            const i = s.doc.slides.findIndex((sl) => sl.id === id);
            const j = i + dir;
            if (i < 0 || j < 0 || j >= s.doc.slides.length) return s;
            const slides = [...s.doc.slides];
            [slides[i], slides[j]] = [slides[j]!, slides[i]!];
            return { doc: { ...s.doc, slides } };
          }),

        setNotes: (slideId, notes) =>
          set((s) => ({ doc: mapSlide(s.doc, slideId, (sl) => ({ ...sl, notes })) })),

        setRevealMode: (slideId, revealMode) =>
          set((s) => ({ doc: mapSlide(s.doc, slideId, (sl) => ({ ...sl, revealMode })) })),

        addHighlightKeyframe: (slideId, keyframe) =>
          set((s) => ({
            doc: mapSlide(s.doc, slideId, (sl) => ({
              ...sl,
              highlights: [...(sl.highlights ?? []).filter((k) => k.at !== keyframe.at), keyframe].sort(
                (a, b) => a.at - b.at,
              ),
            })),
          })),

        removeHighlightKeyframe: (slideId, at) =>
          set((s) => ({
            doc: mapSlide(s.doc, slideId, (sl) => ({
              ...sl,
              highlights: (sl.highlights ?? []).filter((k) => k.at !== at),
            })),
          })),

        applyAnimationPreset: (preset) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) => ({
              ...sl,
              revealMode: preset.revealMode,
              highlights: preset.highlights.map((k) => ({ ...k })),
            })),
          })),

        addElement: (el) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) => ({
              ...sl,
              elements: [...sl.elements, { ...el, z: sl.elements.length }],
            })),
          })),

        updateElement: (elementId, patch) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) =>
              mapElement(sl, elementId, (e) => ({ ...e, ...patch }) as SceneElement),
            ),
          })),

        updateCodeSnippet: (elementId, patch) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) =>
              mapElement(sl, elementId, (e) =>
                e.type === "code" ? { ...e, snippet: { ...e.snippet, ...patch } } : e,
              ),
            ),
          })),

        setCodeTitle: (elementId, title) => {
          const language = detectLanguageFromFilename(title);
          get().updateCodeSnippet(elementId, { title, ...(language ? { language } : {}) });
        },

        removeElement: (elementId) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) => ({
              ...sl,
              elements: sl.elements.filter((e) => e.id !== elementId),
            })),
          })),

        removeElements: (elementIds) =>
          set((s) => {
            const ids = new Set(elementIds);
            return {
              doc: mapSlide(s.doc, s.activeSlideId, (sl) => ({
                ...sl,
                elements: sl.elements.filter((e) => !ids.has(e.id)),
              })),
            };
          }),

        moveElements: (elementIds, dx, dy) =>
          set((s) => {
            const ids = new Set(elementIds);
            return {
              doc: mapElements(s.doc, s.activeSlideId, (elements) =>
                elements.map((e) => (ids.has(e.id) ? { ...e, x: e.x + dx, y: e.y + dy } : e)),
              ),
            };
          }),

        bringToFront: (elementIds) =>
          set((s) => ({
            doc: mapElements(s.doc, s.activeSlideId, (elements) => restack(elements, elementIds, true)),
          })),

        sendToBack: (elementIds) =>
          set((s) => ({
            doc: mapElements(s.doc, s.activeSlideId, (elements) => restack(elements, elementIds, false)),
          })),

        bringForward: (elementId) =>
          set((s) => ({
            doc: mapElements(s.doc, s.activeSlideId, (elements) => restackStep(elements, elementId, 1)),
          })),

        sendBackward: (elementId) =>
          set((s) => ({
            doc: mapElements(s.doc, s.activeSlideId, (elements) => restackStep(elements, elementId, -1)),
          })),

        setCanvas: (patch) => set((s) => ({ doc: { ...s.doc, canvas: { ...s.doc.canvas, ...patch } } })),

        setBackground: (patch) =>
          set((s) => ({
            doc: mapSlide(s.doc, s.activeSlideId, (sl) => ({
              ...sl,
              background: { ...sl.background, ...patch },
            })),
          })),

        applyBackgroundToAllSlides: () =>
          set((s) => {
            const background = activeSlide(s).background;
            return {
              doc: { ...s.doc, slides: s.doc.slides.map((sl) => ({ ...sl, background: { ...background } })) },
            };
          }),

        applyTemplate: (style, codeElementId) =>
          set((s) => {
            let doc = {
              ...s.doc,
              canvas: { ...s.doc.canvas, watermark: style.watermark },
            };
            doc = mapSlide(doc, s.activeSlideId, (sl) => ({ ...sl, background: style.background }));
            const slide = doc.slides.find((sl) => sl.id === s.activeSlideId);
            const target =
              (codeElementId && slide?.elements.find((e) => e.id === codeElementId)) ??
              slide?.elements.find((e) => e.type === "code");
            if (target && target.type === "code") {
              doc = mapSlide(doc, s.activeSlideId, (sl) =>
                mapElement(sl, target.id, (e) =>
                  e.type === "code"
                    ? {
                        ...e,
                        snippet: {
                          ...e.snippet,
                          themeId: style.themeId,
                          chrome: style.chrome,
                          fontSize: style.fontSize,
                          radius: style.radius,
                          shadow: style.shadow,
                          lineNumbers: style.lineNumbers,
                          ligatures: style.ligatures,
                        },
                      }
                    : e,
                ),
              );
            }
            return { doc };
          }),

        loadScene: (scene) => {
          const safe = coerceToScene(scene) ?? DEFAULT_SCENE;
          set({ doc: safe, activeSlideId: safe.slides[0]!.id });
        },

        reset: () => set({ doc: DEFAULT_SCENE, activeSlideId: DEFAULT_SCENE.slides[0]!.id }),
      }),
      {
        limit: 200,
        partialize: (state) => ({ doc: state.doc }),
        handleSet: (handleSet) => groupBursts(handleSet, 350),
      },
    ),
    {
      name: "prismshot:editor:v1",
      version: 3,
      partialize: (state) => ({ doc: state.doc, activeSlideId: state.activeSlideId }),
      migrate: (persisted) => {
        const p = persisted as { doc?: unknown; activeSlideId?: string };
        const scene = coerceToScene(p?.doc);
        if (!scene) return { doc: DEFAULT_SCENE, activeSlideId: DEFAULT_SCENE.slides[0]!.id };
        return { doc: scene, activeSlideId: scene.slides[0]!.id };
      },
      skipHydration: true,
    },
  ),
);

export const undo = () => useEditorStore.temporal.getState().undo();
export const redo = () => useEditorStore.temporal.getState().redo();

/** Selectors */
export function activeSlide(s: Pick<EditorState, "doc" | "activeSlideId">): Slide {
  return s.doc.slides.find((sl) => sl.id === s.activeSlideId) ?? s.doc.slides[0]!;
}

export function firstCodeElement(slide: Slide) {
  return slide.elements.find((e): e is Extract<SceneElement, { type: "code" }> => e.type === "code");
}
