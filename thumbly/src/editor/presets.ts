import type { Bg, TextLayer } from "./types";

export type FontGroup = "impact" | "chunky" | "clean" | "serif" | "fun" | "trendy" | "arabic";

export const FONT_GROUPS: { id: FontGroup; label: string }[] = [
  { id: "impact", label: "Impact" },
  { id: "chunky", label: "Chunky" },
  { id: "clean", label: "Clean" },
  { id: "serif", label: "Serif" },
  { id: "fun", label: "Fun" },
  { id: "trendy", label: "Trendy" },
  { id: "arabic", label: "Arabic" },
];

export type FontDef = {
  family: string;
  weight: number; // the weight we load and use by default
  width: number; // average glyph width / font size, for text height estimates
  group: FontGroup;
  spec: string; // Google Fonts css2 "family=" value
  italic?: boolean; // has a real italic face
  note?: string; // short style label shown in the picker
};

// Picked from what creators use for Reels, Shorts and TikTok covers: condensed heavyweights for energy,
// chunky faces for punch, bold geometric sans for clean looks, serifs for editorial, plus Arabic display faces.
export const FONTS: FontDef[] = [
  // Impact: tall, condensed, urgent
  { family: "Anton", weight: 400, width: 0.44, group: "impact", spec: "Anton" },
  { family: "Bebas Neue", weight: 400, width: 0.38, group: "impact", spec: "Bebas+Neue" },
  { family: "Oswald", weight: 700, width: 0.5, group: "impact", spec: "Oswald:wght@700" },
  { family: "League Gothic", weight: 400, width: 0.36, group: "impact", spec: "League+Gothic" },
  // Chunky: heavy and rounded, readable when tiny
  { family: "Archivo Black", weight: 400, width: 0.68, group: "chunky", spec: "Archivo+Black" },
  { family: "Bowlby One", weight: 400, width: 0.72, group: "chunky", spec: "Bowlby+One" },
  { family: "Lilita One", weight: 400, width: 0.52, group: "chunky", spec: "Lilita+One" },
  { family: "Titan One", weight: 400, width: 0.66, group: "chunky", spec: "Titan+One" },
  // Clean: modern bold sans
  { family: "Montserrat", weight: 800, width: 0.68, group: "clean", spec: "Montserrat:wght@800" },
  { family: "Poppins", weight: 800, width: 0.66, group: "clean", spec: "Poppins:wght@800" },
  { family: "Bricolage Grotesque", weight: 800, width: 0.56, group: "clean", spec: "Bricolage+Grotesque:wght@400;600;800" },
  { family: "Space Grotesk", weight: 700, width: 0.6, group: "clean", spec: "Space+Grotesk:wght@700" },
  { family: "Unbounded", weight: 800, width: 0.8, group: "clean", spec: "Unbounded:wght@800" },
  { family: "Syne", weight: 800, width: 0.68, group: "clean", spec: "Syne:wght@800" },
  { family: "Inter", weight: 700, width: 0.6, group: "clean", spec: "Inter:wght@400;500;600;700" },
  // Serif: editorial and elegant
  { family: "Playfair Display", weight: 800, width: 0.62, group: "serif", spec: "Playfair+Display:ital,wght@0,800;1,800", italic: true },
  { family: "DM Serif Display", weight: 400, width: 0.55, group: "serif", spec: "DM+Serif+Display:ital@0;1", italic: true },
  { family: "Abril Fatface", weight: 400, width: 0.6, group: "serif", spec: "Abril+Fatface" },
  { family: "Instrument Serif", weight: 400, width: 0.46, group: "serif", spec: "Instrument+Serif:ital@0;1", italic: true },
  // Fun: comic, marker, script
  { family: "Bangers", weight: 400, width: 0.48, group: "fun", spec: "Bangers" },
  { family: "Luckiest Guy", weight: 400, width: 0.6, group: "fun", spec: "Luckiest+Guy" },
  { family: "Permanent Marker", weight: 400, width: 0.6, group: "fun", spec: "Permanent+Marker" },
  { family: "Caveat", weight: 700, width: 0.42, group: "fun", spec: "Caveat:wght@700" },
  { family: "Pacifico", weight: 400, width: 0.55, group: "fun", spec: "Pacifico" },
  { family: "Dancing Script", weight: 700, width: 0.5, group: "fun", spec: "Dancing+Script:wght@700" },
  // Trendy: free look-alikes of popular Reels text styles. Instagram's own fonts are proprietary and not licensed for reuse.
  { family: "Marck Script", weight: 400, width: 0.42, group: "trendy", spec: "Marck+Script", note: "Signature script" },
  { family: "Coiny", weight: 400, width: 0.6, group: "trendy", spec: "Coiny", note: "Bubble" },
  { family: "Gravitas One", weight: 400, width: 0.72, group: "trendy", spec: "Gravitas+One", note: "Poster serif" },
  { family: "Fjalla One", weight: 400, width: 0.46, group: "trendy", spec: "Fjalla+One", note: "Squeeze" },
  { family: "Protest Revolution", weight: 400, width: 0.55, group: "trendy", spec: "Protest+Revolution", note: "Marker protest" },
  { family: "Quicksand", weight: 700, width: 0.58, group: "trendy", spec: "Quicksand:wght@700", note: "Soft deco" },
  { family: "Courier Prime", weight: 700, width: 0.6, group: "trendy", spec: "Courier+Prime:wght@700", note: "Typewriter" },
  { family: "Racing Sans One", weight: 400, width: 0.55, group: "trendy", spec: "Racing+Sans+One", note: "Strong racing" },
  { family: "Antic Didone", weight: 400, width: 0.5, group: "trendy", spec: "Antic+Didone", note: "Elegant didone" },
  { family: "Lexend", weight: 800, width: 0.66, group: "trendy", spec: "Lexend:wght@800", note: "Modern wide" },
  { family: "Gabarito", weight: 800, width: 0.62, group: "trendy", spec: "Gabarito:wght@800", note: "Modern" },
  { family: "Cormorant", weight: 700, width: 0.44, group: "trendy", spec: "Cormorant:wght@700", note: "Literature serif" },
  { family: "Instrument Sans", weight: 700, width: 0.56, group: "trendy", spec: "Instrument+Sans:wght@700", note: "Classic" },
  { family: "JetBrains Mono", weight: 800, width: 0.62, group: "trendy", spec: "JetBrains+Mono:wght@500;800", note: "Editor mono" },
  { family: "Shrikhand", weight: 400, width: 0.6, group: "trendy", spec: "Shrikhand", note: "Retro italic" },
  { family: "Chewy", weight: 400, width: 0.52, group: "trendy", spec: "Chewy", note: "Playful" },
  { family: "Baloo 2", weight: 800, width: 0.6, group: "trendy", spec: "Baloo+2:wght@800", note: "Soft rounded" },
  // Arabic display faces (all include Latin too)
  { family: "Cairo", weight: 800, width: 0.56, group: "arabic", spec: "Cairo:wght@400;800" },
  { family: "Changa", weight: 800, width: 0.55, group: "arabic", spec: "Changa:wght@800" },
  { family: "Lalezar", weight: 400, width: 0.5, group: "arabic", spec: "Lalezar" },
  { family: "Reem Kufi", weight: 700, width: 0.55, group: "arabic", spec: "Reem+Kufi:wght@700" },
  { family: "Tajawal", weight: 900, width: 0.52, group: "arabic", spec: "Tajawal:wght@900" },
  { family: "El Messiri", weight: 700, width: 0.55, group: "arabic", spec: "El+Messiri:wght@700" },
  { family: "Rakkas", weight: 400, width: 0.55, group: "arabic", spec: "Rakkas" },
];

export const findFont = (family: string) => FONTS.find((f) => f.family === family);
export const fontWidth = (family: string) => findFont(family)?.width ?? 0.56;

// One stylesheet request for every font (files only download when a face is actually used).
export const FONTS_HREF =
  "https://fonts.googleapis.com/css2?" +
  [...FONTS.map((f) => f.spec), "Permanent+Marker"]
    .filter((v, i, a) => a.indexOf(v) === i)
    .map((s) => `family=${s}`)
    .join("&") +
  "&display=swap";

// Canvas text only draws correctly once the face is loaded.
export const fontSpec = (l: { fontFamily: string; weight: number; italic: boolean }) =>
  `${l.italic ? "italic " : ""}${l.weight} 48px "${l.fontFamily}"`;

export const hasArabic = (t: string) => /[\u0600-\u06FF]/.test(t);

type TextPatch = Partial<Omit<TextLayer, "id" | "type">>;

export type TextPreset = {
  id: string;
  label: string;
  aliases: string[];
  patch: TextPatch;
};

export const TEXT_PRESETS: TextPreset[] = [
  {
    id: "slab",
    label: "Slab",
    aliases: ["slab", "impact"],
    patch: {
      fontFamily: "Anton", weight: 400, italic: false, fill: "#FFFFFF", stroke: "#111111",
      strokeWidth: 18, shadow: { color: "#111111", blur: 0, x: 10, y: 12 },
      uppercase: true, letterSpacing: 2, lineHeight: 0.95,
    },
  },
  {
    id: "marker",
    label: "Marker",
    aliases: ["marker", "handwritten"],
    patch: {
      fontFamily: "Permanent Marker", weight: 400, italic: false, fill: "#111111", stroke: "#FFD83D",
      strokeWidth: 26, shadow: null, uppercase: false, letterSpacing: 0, lineHeight: 1.05,
    },
  },
  {
    id: "neon",
    label: "Neon",
    aliases: ["neon", "glow"],
    patch: {
      fontFamily: "Bricolage Grotesque", weight: 800, italic: false, fill: "#C8F0FF", stroke: "#FFFFFF",
      strokeWidth: 0, shadow: { color: "#3DB8FF", blur: 44, x: 0, y: 0 },
      uppercase: true, letterSpacing: 0, lineHeight: 1,
    },
  },
  {
    id: "serif",
    label: "Serif",
    aliases: ["serif", "editorial", "elegant"],
    patch: {
      fontFamily: "Instrument Serif", weight: 400, italic: true, fill: "#151310", stroke: "#151310",
      strokeWidth: 0, shadow: null, uppercase: false, letterSpacing: 0, lineHeight: 0.95,
    },
  },
  {
    id: "sticker",
    label: "Sticker",
    aliases: ["sticker"],
    patch: {
      fontFamily: "Bricolage Grotesque", weight: 800, italic: false, fill: "#111111", stroke: "#FFFFFF",
      strokeWidth: 30, shadow: { color: "rgba(0,0,0,0.35)", blur: 14, x: 0, y: 8 },
      uppercase: true, letterSpacing: 0, lineHeight: 1,
    },
  },
  {
    id: "arabic",
    label: "Arabic",
    aliases: ["arabic", "cairo"],
    patch: {
      fontFamily: "Cairo", weight: 800, italic: false, fill: "#FFFFFF", stroke: "#111111",
      strokeWidth: 16, shadow: { color: "#111111", blur: 0, x: 8, y: 10 },
      uppercase: false, letterSpacing: 0, lineHeight: 1.15,
    },
  },
  {
    id: "chunky",
    label: "Chunky",
    aliases: ["chunky", "fat", "heavy"],
    patch: {
      fontFamily: "Bowlby One", weight: 400, italic: false, fill: "#FFFFFF", stroke: "#111111",
      strokeWidth: 20, shadow: { color: "#111111", blur: 0, x: 8, y: 10 },
      uppercase: true, letterSpacing: 1, lineHeight: 1,
    },
  },
  {
    id: "comic",
    label: "Comic",
    aliases: ["comic", "bang", "pop"],
    patch: {
      fontFamily: "Bangers", weight: 400, italic: false, fill: "#FFD83D", stroke: "#111111",
      strokeWidth: 20, shadow: { color: "#111111", blur: 0, x: 8, y: 10 },
      uppercase: true, letterSpacing: 3, lineHeight: 1,
    },
  },
  {
    id: "script",
    label: "Script",
    aliases: ["script", "cursive", "fancy"],
    patch: {
      fontFamily: "Pacifico", weight: 400, italic: false, fill: "#FFFFFF", stroke: "#111111",
      strokeWidth: 0, shadow: { color: "rgba(0,0,0,0.4)", blur: 16, x: 0, y: 8 },
      uppercase: false, letterSpacing: 0, lineHeight: 1.1,
    },
  },
];

export const COLORS: Record<string, string> = {
  orange: "#FF7A2F", yellow: "#FFD83D", pink: "#FF6BB5", violet: "#7B5CFF", purple: "#7B5CFF",
  mint: "#36D9A0", green: "#36D9A0", blue: "#5CC8FF", red: "#E5352B", white: "#FFFFFF", black: "#111111",
};

export const SWATCHES = ["#FFFFFF", "#111111", "#FFD83D", "#FF7A2F", "#FF6BB5", "#7B5CFF", "#36D9A0", "#5CC8FF"];

export const BG_PRESETS: { id: string; bg: Bg }[] = [
  { id: "sunset", bg: { kind: "gradient", stops: ["#FFB347", "#FF5A1F", "#C2261B"], angle: 160 } },
  { id: "ocean", bg: { kind: "gradient", stops: ["#5CC8FF", "#7B5CFF", "#2D1E8F"], angle: 160 } },
  { id: "night", bg: { kind: "gradient", stops: ["#1F2A44", "#0B1020"], angle: 160 } },
  { id: "lemon", bg: { kind: "gradient", stops: ["#FFE14A", "#FF9F1C"], angle: 160 } },
  { id: "lagoon", bg: { kind: "gradient", stops: ["#2EC4B6", "#0B6B78"], angle: 160 } },
  { id: "candy", bg: { kind: "gradient", stops: ["#FF6BB5", "#7B5CFF"], angle: 160 } },
  { id: "paper", bg: { kind: "solid", color: "#FFF4D6" } },
  { id: "ink", bg: { kind: "solid", color: "#111111" } },
];

export function bgCss(bg: Bg): string {
  if (bg.kind === "solid") return bg.color;
  if (bg.kind === "image") return "#111111";
  return `linear-gradient(${bg.angle}deg, ${bg.stops.join(", ")})`;
}

