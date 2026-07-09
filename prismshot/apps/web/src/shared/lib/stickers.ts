/**
 * Bundled sticker pack — native Unicode emoji rather than third-party art
 * files. Renders offline with zero network calls or licensing risk, and every
 * platform already ships the glyphs. Added to a slide as an oversized text
 * element (fontSize carries the "sticker" look).
 */
export interface StickerDef {
  id: string;
  emoji: string;
  label: string;
}

export const STICKER_PACK: StickerDef[] = [
  { id: "fire", emoji: "🔥", label: "Fire" },
  { id: "sparkles", emoji: "✨", label: "Sparkles" },
  { id: "star", emoji: "⭐", label: "Star" },
  { id: "rocket", emoji: "🚀", label: "Rocket" },
  { id: "tada", emoji: "🎉", label: "Party" },
  { id: "check", emoji: "✅", label: "Check" },
  { id: "cross", emoji: "❌", label: "Cross" },
  { id: "warning", emoji: "⚠️", label: "Warning" },
  { id: "bulb", emoji: "💡", label: "Idea" },
  { id: "bug", emoji: "🐛", label: "Bug" },
  { id: "heart", emoji: "❤️", label: "Heart" },
  { id: "thumbsup", emoji: "👍", label: "Thumbs up" },
  { id: "eyes", emoji: "👀", label: "Eyes" },
  { id: "clap", emoji: "👏", label: "Clap" },
  { id: "100", emoji: "💯", label: "100" },
  { id: "arrow-right", emoji: "➡️", label: "Arrow right" },
  { id: "point-up", emoji: "☝️", label: "Point up" },
  { id: "lock", emoji: "🔒", label: "Lock" },
  { id: "gear", emoji: "⚙️", label: "Gear" },
  { id: "chart", emoji: "📈", label: "Chart up" },
];
