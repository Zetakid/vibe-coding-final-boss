"use client";

import { create } from "zustand";

/**
 * Typing-animation playback state. Deliberately separate from the editor store:
 * playback is UI state — never persisted, never in undo history.
 */
export interface AnimationState {
  /** 0..1 — fraction of the code revealed. 1 = idle/fully shown. */
  progress: number;
  playing: boolean;
  /** characters per second */
  cps: number;
  loop: boolean;

  play: () => void;
  pause: () => void;
  /** Stop playback and reveal the full code. */
  stop: () => void;
  restart: () => void;
  setProgress: (p: number) => void;
  setCps: (cps: number) => void;
  setLoop: (loop: boolean) => void;
}

export const useAnimationStore = create<AnimationState>()((set) => ({
  progress: 1,
  playing: false,
  cps: 30,
  loop: false,

  play: () => set((s) => ({ playing: true, progress: s.progress >= 1 ? 0 : s.progress })),
  pause: () => set({ playing: false }),
  stop: () => set({ playing: false, progress: 1 }),
  restart: () => set({ playing: true, progress: 0 }),
  setProgress: (progress) => set({ progress: Math.min(1, Math.max(0, progress)) }),
  setCps: (cps) => set({ cps }),
  setLoop: (loop) => set({ loop }),
}));

/** Is the animation currently affecting what the card shows? */
export function isAnimating(s: Pick<AnimationState, "playing" | "progress">): boolean {
  return s.playing || s.progress < 1;
}

/** Characters visible at a given progress for a code length. */
export function visibleChars(progress: number, totalChars: number): number {
  return Math.ceil(Math.min(1, Math.max(0, progress)) * totalChars);
}
