import type { HighlightKeyframe, RevealMode } from "@/shared/lib/animation";

export interface AnimationPreset {
  id: string;
  label: string;
  description: string;
  revealMode: RevealMode;
  highlights: HighlightKeyframe[];
}

/**
 * Canned reveal + highlight combinations, applied to the active slide in one
 * click. `highlights` use fixed progress checkpoints — sensible on most
 * snippets, tweak line numbers afterwards in the Animation panel.
 */
export const ANIMATION_PRESETS: AnimationPreset[] = [
  {
    id: "typewriter",
    label: "Typewriter",
    description: "Classic character-by-character typing, no highlights.",
    revealMode: "char",
    highlights: [],
  },
  {
    id: "line-by-line",
    label: "Line by line",
    description: "Reveals one whole line at a time — reads more like a walkthrough.",
    revealMode: "line",
    highlights: [],
  },
  {
    id: "spotlight-ending",
    label: "Spotlight ending",
    description: "Types normally, then spotlights the last few lines once done.",
    revealMode: "char",
    highlights: [{ at: 0.85, lines: [1, 3] }],
  },
  {
    id: "walkthrough",
    label: "Walkthrough",
    description: "Reveals line by line while spotlighting the line currently being added.",
    revealMode: "line",
    highlights: [
      { at: 0, lines: [1, 1] },
      { at: 0.25, lines: [2, 2] },
      { at: 0.5, lines: [3, 3] },
      { at: 0.75, lines: [4, 4] },
    ],
  },
];
