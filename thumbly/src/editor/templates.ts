import { nanoid } from "nanoid";
import { BG_PRESETS, TEXT_PRESETS, bgCss } from "./presets";
import { shapeLayer, textLayer } from "./layers";
import type { Bg, Project } from "./types";

const bg = (id: string): Bg => BG_PRESETS.find((b) => b.id === id)!.bg;
const preset = (id: string) => TEXT_PRESETS.find((p) => p.id === id)!.patch;

const project = (name: string, background: Bg, layers: Project["layers"]): Project => ({
  id: nanoid(8),
  name,
  bg: background,
  layers,
  updatedAt: Date.now(),
  version: 1,
});

// Stand-in "person" until the user drops a photo in.
const person = () => [
  shapeLayer({ name: "Body", shape: "ellipse", x: 120, y: 1240, width: 840, height: 1000, fill: "#2B2320", stroke: "#FFFFFF", strokeWidth: 26 }),
  shapeLayer({ name: "Head", shape: "ellipse", x: 380, y: 940, width: 320, height: 320, fill: "#2B2320", stroke: "#FFFFFF", strokeWidth: 26 }),
];

export type Template = { id: string; name: string; tag: string; thumb: string; build: () => Project };

export const TEMPLATES: Template[] = [
  {
    id: "stop-doing",
    name: "Stop doing this",
    tag: "Tutorial",
    thumb: bgCss(bg("sunset")),
    build: () =>
      project("Stop doing this", bg("sunset"), [
        ...person(),
        textLayer({ name: "Headline", text: "STOP DOING\nTHIS", y: 470, fontSize: 200 }),
      ]),
  },
  {
    id: "podcast",
    name: "New episode",
    tag: "Podcast",
    thumb: bgCss(bg("night")),
    build: () =>
      project("New episode", bg("night"), [
        shapeLayer({ name: "Glow", shape: "ellipse", x: 140, y: 620, width: 800, height: 800, fill: "#7B5CFF", stroke: "#111111", strokeWidth: 0 }),
        textLayer({ name: "Episode", text: "EP. 42", y: 760, fontSize: 300, ...preset("neon") }),
        textLayer({ name: "Show", text: "THE GROWTH SHOW", y: 1120, fontSize: 90, fontFamily: "Inter", weight: 700, fill: "#FFFFFF", strokeWidth: 0, shadow: null, letterSpacing: 6 }),
      ]),
  },
  {
    id: "recipe",
    name: "5 minute dinner",
    tag: "Recipe",
    thumb: bgCss(bg("lemon")),
    build: () =>
      project("5 minute dinner", bg("lemon"), [
        shapeLayer({ name: "Plate", shape: "ellipse", x: 90, y: 1000, width: 900, height: 900, fill: "#FFFFFF", stroke: "#111111", strokeWidth: 18 }),
        textLayer({ name: "Headline", text: "5 MIN\nDINNER", y: 480, fontSize: 260, fill: "#111111", stroke: "#FFFFFF", shadow: null }),
      ]),
  },
  {
    id: "arabic",
    name: "Arabic hook",
    tag: "Arabic",
    thumb: bgCss(bg("candy")),
    build: () =>
      project("Arabic hook", bg("candy"), [
        ...person(),
        textLayer({ name: "Headline", text: "لا تفعل هذا", y: 480, fontSize: 200, ...preset("arabic") }),
      ]),
  },
  {
    id: "blank",
    name: "Blank cover",
    tag: "Start fresh",
    thumb: bgCss(bg("paper")),
    build: () =>
      project("Untitled cover", bg("paper"), [
        textLayer({ name: "Headline", text: "YOUR HOOK HERE", y: 700, fill: "#111111", stroke: "#FFD83D", shadow: null }),
      ]),
  },
];

export const buildTemplate = (id: string) => (TEMPLATES.find((t) => t.id === id) ?? TEMPLATES[0]).build();
