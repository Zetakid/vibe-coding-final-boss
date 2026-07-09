export type ChromeStyle = "none" | "window" | "terminal" | "editor";

export type BackgroundType = "solid" | "gradient" | "mesh" | "image" | "transparent";

export interface Background {
  type: BackgroundType;
  color: string;
  from: string;
  to: string;
  angle: number;
  /** id into MESH_PRESETS when type === "mesh" */
  meshId?: string;
  /** data URL or remote URL when type === "image" */
  imageUrl?: string;
  /** film-grain overlay on the frame */
  noise?: boolean;
}

/**
 * The snippet document — the single source of truth for the editor.
 * Persisted as JSON (localStorage now, `Project.document` in Phase 5).
 */
export interface SnippetDoc {
  schemaVersion: 1;
  code: string;
  language: string;
  themeId: string;
  title: string;
  chrome: ChromeStyle;
  background: Background;
  padding: number;
  radius: number;
  shadow: number;
  fontSize: number;
  lineNumbers: boolean;
  ligatures: boolean;
  watermark: boolean;
}

export interface LanguageOption {
  id: string;
  label: string;
  /** Monaco language id (differs from Shiki for a few languages). */
  monaco: string;
}

export interface ThemeOption {
  id: string;
  label: string;
  kind: "dark" | "light";
}
