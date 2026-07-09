import type { Background, LanguageOption, SnippetDoc, ThemeOption } from "./types";

export const LANGUAGES: LanguageOption[] = [
  { id: "typescript", label: "TypeScript", monaco: "typescript" },
  { id: "javascript", label: "JavaScript", monaco: "javascript" },
  { id: "tsx", label: "TSX", monaco: "typescript" },
  { id: "jsx", label: "JSX", monaco: "javascript" },
  { id: "python", label: "Python", monaco: "python" },
  { id: "go", label: "Go", monaco: "go" },
  { id: "rust", label: "Rust", monaco: "rust" },
  { id: "java", label: "Java", monaco: "java" },
  { id: "c", label: "C", monaco: "c" },
  { id: "cpp", label: "C++", monaco: "cpp" },
  { id: "csharp", label: "C#", monaco: "csharp" },
  { id: "php", label: "PHP", monaco: "php" },
  { id: "ruby", label: "Ruby", monaco: "ruby" },
  { id: "swift", label: "Swift", monaco: "swift" },
  { id: "kotlin", label: "Kotlin", monaco: "kotlin" },
  { id: "html", label: "HTML", monaco: "html" },
  { id: "css", label: "CSS", monaco: "css" },
  { id: "json", label: "JSON", monaco: "json" },
  { id: "yaml", label: "YAML", monaco: "yaml" },
  { id: "sql", label: "SQL", monaco: "sql" },
  { id: "bash", label: "Bash", monaco: "shell" },
  { id: "markdown", label: "Markdown", monaco: "markdown" },
];

/** Every id here must exist in Shiki's bundled theme registry (`@shikijs/themes`). */
export const THEMES: ThemeOption[] = [
  // Dark
  { id: "github-dark-default", label: "GitHub Dark", kind: "dark" },
  { id: "github-dark-dimmed", label: "GitHub Dark Dimmed", kind: "dark" },
  { id: "one-dark-pro", label: "One Dark Pro", kind: "dark" },
  { id: "vitesse-dark", label: "Vitesse Dark", kind: "dark" },
  { id: "nord", label: "Nord", kind: "dark" },
  { id: "dracula", label: "Dracula", kind: "dark" },
  { id: "monokai", label: "Monokai", kind: "dark" },
  { id: "night-owl", label: "Night Owl", kind: "dark" },
  { id: "tokyo-night", label: "Tokyo Night", kind: "dark" },
  { id: "catppuccin-mocha", label: "Catppuccin Mocha", kind: "dark" },
  { id: "material-theme-darker", label: "Material Darker", kind: "dark" },
  { id: "solarized-dark", label: "Solarized Dark", kind: "dark" },
  { id: "ayu-dark", label: "Ayu Dark", kind: "dark" },
  { id: "synthwave-84", label: "Synthwave '84", kind: "dark" },
  { id: "kanagawa-wave", label: "Kanagawa", kind: "dark" },
  // Light
  { id: "github-light-default", label: "GitHub Light", kind: "light" },
  { id: "one-light", label: "One Light", kind: "light" },
  { id: "vitesse-light", label: "Vitesse Light", kind: "light" },
  { id: "solarized-light", label: "Solarized Light", kind: "light" },
  { id: "catppuccin-latte", label: "Catppuccin Latte", kind: "light" },
  { id: "min-light", label: "Min Light", kind: "light" },
];

/** Looks up a theme's light/dark kind by id — the reliable way to branch UI on contrast. */
export function isLightTheme(themeId: string): boolean {
  return THEMES.find((t) => t.id === themeId)?.kind === "light";
}

export interface MeshPreset {
  id: string;
  label: string;
  css: string;
}

/** Layered radial gradients — organic "mesh" backgrounds. */
export const MESH_PRESETS: MeshPreset[] = [
  {
    id: "solar",
    label: "Solar",
    css: "radial-gradient(at 20% 20%, #f59e0b 0px, transparent 55%), radial-gradient(at 80% 15%, #e11d48 0px, transparent 55%), radial-gradient(at 35% 90%, #7c2d12 0px, transparent 60%), #1c1917",
  },
  {
    id: "lagoon",
    label: "Lagoon",
    css: "radial-gradient(at 15% 25%, #06b6d4 0px, transparent 55%), radial-gradient(at 85% 20%, #6366f1 0px, transparent 50%), radial-gradient(at 50% 95%, #0f766e 0px, transparent 60%), #0c0a09",
  },
  {
    id: "flora",
    label: "Flora",
    css: "radial-gradient(at 25% 15%, #84cc16 0px, transparent 50%), radial-gradient(at 80% 30%, #10b981 0px, transparent 55%), radial-gradient(at 45% 90%, #eab308 0px, transparent 55%), #1a2e05",
  },
  {
    id: "blush",
    label: "Blush",
    css: "radial-gradient(at 20% 30%, #fda4af 0px, transparent 55%), radial-gradient(at 80% 20%, #fdba74 0px, transparent 55%), radial-gradient(at 55% 95%, #f9a8d4 0px, transparent 60%), #fff7ed",
  },
];

export interface BackgroundPreset {
  id: string;
  label: string;
  value: Pick<Background, "type" | "color" | "from" | "to"> & Partial<Background>;
}

export const BACKGROUND_PRESETS: BackgroundPreset[] = [
  { id: "beam", label: "Beam", value: { type: "gradient", color: "#1c1917", from: "#f59e0b", to: "#e11d48" } },
  { id: "dusk", label: "Dusk", value: { type: "gradient", color: "#1c1917", from: "#f97316", to: "#7f1d1d" } },
  { id: "meadow", label: "Meadow", value: { type: "gradient", color: "#1c1917", from: "#84cc16", to: "#0d9488" } },
  { id: "ocean", label: "Ocean", value: { type: "gradient", color: "#1c1917", from: "#06b6d4", to: "#1e3a8a" } },
  { id: "orchid", label: "Orchid", value: { type: "gradient", color: "#1c1917", from: "#f472b6", to: "#7c2d12" } },
  // Extra curated gradient shades (product-owner request, 2026-07-06).
  { id: "violet-dream", label: "Violet Dream", value: { type: "gradient", color: "#1c1917", from: "#8b5cf6", to: "#6366f1" } },
  { id: "coral-reef", label: "Coral Reef", value: { type: "gradient", color: "#1c1917", from: "#fb7185", to: "#fb923c" } },
  { id: "emerald-sea", label: "Emerald Sea", value: { type: "gradient", color: "#1c1917", from: "#10b981", to: "#0891b2" } },
  { id: "crimson-wave", label: "Crimson Wave", value: { type: "gradient", color: "#1c1917", from: "#dc2626", to: "#7f1d1d" } },
  { id: "midnight-navy", label: "Midnight Navy", value: { type: "gradient", color: "#0f172a", from: "#1e293b", to: "#0f172a" } },
  { id: "citrus-punch", label: "Citrus Punch", value: { type: "gradient", color: "#1c1917", from: "#a3e635", to: "#facc15" } },
  { id: "golden-hour", label: "Golden Hour", value: { type: "gradient", color: "#1c1917", from: "#f59e0b", to: "#fb923c" } },
  { id: "mint-frost", label: "Mint Frost", value: { type: "gradient", color: "#0c4a6e", from: "#5eead4", to: "#38bdf8" } },
  { id: "magenta-bloom", label: "Magenta Bloom", value: { type: "gradient", color: "#1c1917", from: "#d946ef", to: "#7c3aed" } },
  { id: "deep-teal", label: "Deep Teal", value: { type: "gradient", color: "#164e63", from: "#0e7490", to: "#164e63" } },
  { id: "cream-sand", label: "Cream Sand", value: { type: "gradient", color: "#fef3c7", from: "#fef3c7", to: "#d6d3d1" } },
  { id: "indigo-sky", label: "Indigo Sky", value: { type: "gradient", color: "#1c1917", from: "#4f46e5", to: "#38bdf8" } },
  { id: "salmon-kiss", label: "Salmon Kiss", value: { type: "gradient", color: "#fda4af", from: "#fda4af", to: "#f472b6" } },
  { id: "powder-blue", label: "Powder Blue", value: { type: "gradient", color: "#dbeafe", from: "#dbeafe", to: "#bfdbfe" } },
  { id: "sage-whisper", label: "Sage Whisper", value: { type: "gradient", color: "#d9f99d", from: "#d9f99d", to: "#bbf7d0" } },
  { id: "slate-storm", label: "Slate Storm", value: { type: "gradient", color: "#334155", from: "#64748b", to: "#334155" } },
  { id: "lavender-mist", label: "Lavender Mist", value: { type: "gradient", color: "#ddd6fe", from: "#ddd6fe", to: "#f5f3ff" } },
  { id: "sunset-flare", label: "Sunset Flare", value: { type: "gradient", color: "#1c1917", from: "#f97316", to: "#dc2626" } },
  { id: "berry-wine", label: "Berry Wine", value: { type: "gradient", color: "#831843", from: "#831843", to: "#db2777" } },
  { id: "graphite-fade", label: "Graphite Fade", value: { type: "gradient", color: "#27272a", from: "#52525b", to: "#27272a" } },
  { id: "cobalt-violet", label: "Cobalt Violet", value: { type: "gradient", color: "#1c1917", from: "#2563eb", to: "#7c3aed" } },
  { id: "desert-tan", label: "Desert Tan", value: { type: "gradient", color: "#a3714b", from: "#d6a578", to: "#a3714b" } },
  { id: "aurora-teal", label: "Aurora Teal", value: { type: "gradient", color: "#1c1917", from: "#22d3ee", to: "#a78bfa" } },
  { id: "rose-gold", label: "Rose Gold", value: { type: "gradient", color: "#fbcfe8", from: "#fbcfe8", to: "#fca5a5" } },
  { id: "steel-gray", label: "Steel Gray", value: { type: "gradient", color: "#475569", from: "#94a3b8", to: "#475569" } },
  { id: "hot-magenta", label: "Hot Magenta", value: { type: "gradient", color: "#1c1917", from: "#ec4899", to: "#a21caf" } },
  { id: "ember-glow", label: "Ember Glow", value: { type: "gradient", color: "#1c1917", from: "#ea580c", to: "#b91c1c" } },
  { id: "solar", label: "Solar mesh", value: { type: "mesh", meshId: "solar", color: "#1c1917", from: "#000", to: "#000" } },
  { id: "lagoon", label: "Lagoon mesh", value: { type: "mesh", meshId: "lagoon", color: "#0c0a09", from: "#000", to: "#000" } },
  { id: "flora", label: "Flora mesh", value: { type: "mesh", meshId: "flora", color: "#1a2e05", from: "#000", to: "#000" } },
  { id: "blush", label: "Blush mesh", value: { type: "mesh", meshId: "blush", color: "#fff7ed", from: "#000", to: "#000" } },
  { id: "graphite", label: "Graphite", value: { type: "solid", color: "#292524", from: "#000", to: "#000" } },
  { id: "midnight", label: "Midnight", value: { type: "solid", color: "#0c0a09", from: "#000", to: "#000" } },
  { id: "paper", label: "Paper", value: { type: "solid", color: "#f5f5f4", from: "#fff", to: "#fff" } },
  { id: "none", label: "None", value: { type: "transparent", color: "#000000", from: "#000", to: "#000" } },
];

/** filename extension → language id (drives autodetect on rename). */
export const EXTENSION_TO_LANGUAGE: Record<string, string> = {
  ts: "typescript",
  mts: "typescript",
  tsx: "tsx",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  jsx: "jsx",
  py: "python",
  go: "go",
  rs: "rust",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  hpp: "cpp",
  cs: "csharp",
  php: "php",
  rb: "ruby",
  swift: "swift",
  kt: "kotlin",
  kts: "kotlin",
  html: "html",
  htm: "html",
  css: "css",
  json: "json",
  yml: "yaml",
  yaml: "yaml",
  sql: "sql",
  sh: "bash",
  bash: "bash",
  zsh: "bash",
  md: "markdown",
};

export function detectLanguageFromFilename(name: string): string | null {
  const ext = /\.([a-z0-9]+)$/i.exec(name.trim())?.[1]?.toLowerCase();
  return ext ? (EXTENSION_TO_LANGUAGE[ext] ?? null) : null;
}

/** language id → theSVG (thesvg.org) brand-icon slug for the chrome header. */
export const LANGUAGE_ICON_SLUGS: Record<string, string> = {
  typescript: "typescript",
  tsx: "react",
  javascript: "javascript",
  jsx: "react",
  python: "python",
  go: "go",
  rust: "rust",
  java: "java",
  c: "c",
  cpp: "cplusplus",
  csharp: "csharp",
  php: "php",
  ruby: "ruby",
  swift: "swift",
  kotlin: "kotlin",
  html: "html5",
  css: "css",
  json: "json",
  yaml: "yaml",
  bash: "gnubash",
  markdown: "markdown",
};

export const DEFAULT_CODE = `type Memo = Record<number, number>;

export function fib(n: number, memo: Memo = {}): number {
  if (n <= 1) return n;
  return (memo[n] ??= fib(n - 1, memo) + fib(n - 2, memo));
}

console.log(fib(42)); // 267914296 — instantly
`;

export const DEFAULT_DOC: SnippetDoc = {
  schemaVersion: 1,
  code: DEFAULT_CODE,
  language: "typescript",
  themeId: "github-dark-default",
  title: "fibonacci.ts",
  chrome: "window",
  background: { type: "gradient", color: "#1c1917", from: "#f59e0b", to: "#e11d48", angle: 135 },
  padding: 48,
  radius: 12,
  shadow: 60,
  fontSize: 14,
  lineNumbers: true,
  ligatures: true,
  watermark: false,
};
