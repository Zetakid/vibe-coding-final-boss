/** How reveal progress (0..1) maps to visible code content. */
export type RevealMode = "char" | "line";

/**
 * A highlight cue: from this point in the reveal onward (until the next
 * cue), spotlight this 1-indexed inclusive line range on the slide's
 * animated code element. `lines: null` clears any active highlight.
 */
export interface HighlightKeyframe {
  /** 0..1 — reveal progress at which this cue takes effect. */
  at: number;
  lines: [number, number] | null;
}

/** The substring of `code` visible at `progress`, in either reveal mode. */
export function revealedText(code: string, progress: number, mode: RevealMode): string {
  const p = Math.min(1, Math.max(0, progress));
  if (mode === "char") {
    return code.slice(0, Math.ceil(p * code.length));
  }
  const lines = code.split("\n");
  const visibleLines = Math.ceil(p * lines.length);
  return lines.slice(0, visibleLines).join("\n");
}

/**
 * The highlight in effect at `progress`: the last keyframe whose `at` is
 * `<= progress` (a step/cue timeline, not a smooth tween). No keyframe at or
 * before `progress` means no active highlight.
 */
export function activeHighlight(
  keyframes: HighlightKeyframe[],
  progress: number,
): [number, number] | null {
  const p = Math.min(1, Math.max(0, progress));
  let active: HighlightKeyframe | null = null;
  for (const kf of keyframes) {
    if (kf.at <= p && (active === null || kf.at >= active.at)) active = kf;
  }
  return active?.lines ?? null;
}

/** Frame plan for deterministic GIF rendering of a typing animation. */
export interface FramePlan {
  /** number of characters revealed at each frame (monotonic, ends at total) */
  charSteps: number[];
  /** per-frame delay in ms */
  delayMs: number;
  /** trailing hold on the final frame in ms */
  holdMs: number;
}

export const MAX_GIF_FRAMES = 120;

export function planFrames(totalChars: number, cps: number): FramePlan {
  const safeTotal = Math.max(1, totalChars);
  const charsPerFrame = Math.max(1, Math.ceil(safeTotal / MAX_GIF_FRAMES));
  const charSteps: number[] = [];
  for (let c = charsPerFrame; c < safeTotal; c += charsPerFrame) charSteps.push(c);
  charSteps.push(safeTotal);
  return {
    charSteps,
    delayMs: Math.round((charsPerFrame / Math.max(1, cps)) * 1000),
    holdMs: 1500,
  };
}
