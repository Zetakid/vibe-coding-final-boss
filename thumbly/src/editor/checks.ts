import { CANVAS, ZONES } from "./reels";
import { fontWidth } from "./presets";
import type { Bg, Layer, Project, TextLayer } from "./types";

type Box = { x: number; y: number; w: number; h: number };

export function estimateTextHeight(l: TextLayer): number {
  const perLine = Math.max(1, Math.floor(l.width / (l.fontSize * fontWidth(l.fontFamily))));
  const lines = l.text
    .split("\n")
    .reduce((n, line) => n + Math.max(1, Math.ceil(line.length / perLine)), 0);
  return Math.round(lines * l.fontSize * l.lineHeight);
}

export const layerBox = (l: Layer): Box => ({
  x: l.x,
  y: l.y,
  w: l.width,
  h: l.type === "text" ? estimateTextHeight(l) : l.height,
});

const overlap = (a: Box, b: Box) => {
  const w = Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x);
  const h = Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y);
  return w > 0 && h > 0 ? w * h : 0;
};

const parseHex = (c: string): [number, number, number] | null => {
  const m = /^#?([0-9a-f]{6})$/i.exec(c);
  if (!m) return null;
  const n = parseInt(m[1], 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const lum = ([r, g, b]: [number, number, number]) => {
  const f = (v: number) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b);
};

export function contrastRatio(a: string, b: string): number | null {
  const x = parseHex(a);
  const y = parseHex(b);
  if (!x || !y) return null;
  const [hi, lo] = [lum(x), lum(y)].sort((p, q) => q - p);
  return (hi + 0.05) / (lo + 0.05);
}

function bgAverage(bg: Bg): string {
  if (bg.kind === "image") {
    const c = parseHex(bg.avg) ?? [128, 128, 128];
    return "#" + c.map((v) => Math.round(v * (1 - bg.dim)).toString(16).padStart(2, "0")).join("");
  }
  const colors = bg.kind === "solid" ? [bg.color] : bg.stops;
  const rgbs = colors.map(parseHex).filter((v): v is [number, number, number] => !!v);
  if (!rgbs.length) return "#808080";
  const avg = [0, 1, 2].map((i) => Math.round(rgbs.reduce((s, c) => s + c[i], 0) / rgbs.length));
  return "#" + avg.map((v) => v.toString(16).padStart(2, "0")).join("");
}

export type Issue = {
  layerId: string;
  layerName: string;
  kind: "zone" | "contrast";
  message: string;
  fix?: Record<string, number>;
};

export function findIssues(p: Project): Issue[] {
  const out: Issue[] = [];
  const canvasArea = CANVAS.w * CANVAS.h;
  const bgc = bgAverage(p.bg);

  for (const l of p.layers) {
    if (!l.visible || l.type !== "text") continue; // decorative shapes and photos are not flagged
    const box = layerBox(l);
    const area = box.w * box.h;
    if (area <= 0 || area > canvasArea * 0.6) continue; // treat as backdrop

    for (const z of ZONES) {
      if (overlap(box, z) / area < 0.25) continue;
      if (z.key === "top") out.push({ layerId: l.id, layerName: l.name, kind: "zone", message: `${l.name} sits under the top bar`, fix: { y: z.h + 24 } });
      else if (z.key === "bottom") out.push({ layerId: l.id, layerName: l.name, kind: "zone", message: `${l.name} sits under the caption`, fix: { y: Math.max(z.h + 24, z.y - box.h - 24) } });
      else out.push({ layerId: l.id, layerName: l.name, kind: "zone", message: `${l.name} is behind the side buttons`, fix: { x: Math.max(24, z.x - box.w - 24) } });
      break;
    }

    if (l.strokeWidth < 6) {
      const ratio = contrastRatio(l.fill, bgc);
      if (ratio !== null && ratio < 3) {
        out.push({ layerId: l.id, layerName: l.name, kind: "contrast", message: `${l.name} is hard to read on this background` });
      }
    }
  }
  return out;
}
