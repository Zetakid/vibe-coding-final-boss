import { MESH_PRESETS, type Background } from "@/entities/snippet";

/**
 * Resolve a Background document value into CSS properties for the frame.
 * Pure and unit-tested — the single source of truth used by preview AND export.
 */
export function backgroundStyle(bg: Background): React.CSSProperties {
  switch (bg.type) {
    case "gradient":
      return { background: `linear-gradient(${bg.angle}deg, ${bg.from}, ${bg.to})` };
    case "mesh": {
      const mesh = MESH_PRESETS.find((m) => m.id === bg.meshId) ?? MESH_PRESETS[0];
      return { background: mesh ? mesh.css : bg.color };
    }
    case "image":
      return bg.imageUrl
        ? {
            backgroundImage: `url("${bg.imageUrl}")`,
            backgroundSize: "cover",
            backgroundPosition: "center",
          }
        : { background: bg.color };
    case "solid":
      return { background: bg.color };
    case "transparent":
    default:
      return { background: "transparent" };
  }
}

/** Inline SVG film grain — no network request, works in exports. */
export const NOISE_DATA_URI =
  'url("data:image/svg+xml,%3Csvg xmlns=\'http://www.w3.org/2000/svg\' width=\'160\' height=\'160\'%3E%3Cfilter id=\'n\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.9\' numOctaves=\'2\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23n)\' opacity=\'0.5\'/%3E%3C/svg%3E")';
