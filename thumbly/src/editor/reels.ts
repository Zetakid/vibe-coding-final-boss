// Instagram Reels geometry. Approximate values from common guidance:
// re-verify against the live Instagram UI before release. Keep everything here.

export const CANVAS = { w: 1080, h: 1920 } as const;

const r = Math.round;

export const ZONES = [
  { key: "top", label: "Top bar", x: 0, y: 0, w: CANVAS.w, h: r(CANVAS.h * 0.14) },
  {
    key: "bottom",
    label: "Caption + audio",
    x: 0,
    y: CANVAS.h - r(CANVAS.h * 0.2),
    w: CANVAS.w,
    h: r(CANVAS.h * 0.2),
  },
  {
    key: "rail",
    label: "Buttons",
    x: CANVAS.w - r(CANVAS.w * 0.12),
    y: r(CANVAS.h * 0.44),
    w: r(CANVAS.w * 0.12),
    h: r(CANVAS.h * 0.36),
  },
] as const;

export type Zone = (typeof ZONES)[number];

// 3:4 centre crop shown on the profile grid.
export const GRID_CROP = { y: (CANVAS.h - 1440) / 2, h: 1440 } as const;
