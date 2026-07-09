/**
 * Public plugin interfaces. Kept framework- and app-agnostic on purpose —
 * this package has no dependency on React, Next.js, or any `apps/*` type, so
 * it can eventually back non-web integrations too (CLI, GitHub Action; see
 * roadmap 6d). The web app adapts these minimal shapes into its own richer
 * internal types at the registration boundary.
 */

export type ThemeKind = "dark" | "light";

export interface PrismshotTheme {
  id: string;
  label: string;
  kind: ThemeKind;
}

export type BackgroundKind = "solid" | "gradient";

export interface PrismshotBackground {
  id: string;
  label: string;
  type: BackgroundKind;
  /** Base/solid color, or the gradient's fallback color. */
  color: string;
  /** Required when type is "gradient". */
  from?: string;
  to?: string;
  /** Gradient angle in degrees. */
  angle?: number;
}

export interface PrismshotTemplate {
  id: string;
  name: string;
  description: string;
  category: string;
  /** References a PrismshotTheme id (built-in or plugin-contributed). */
  themeId: string;
  /** References a PrismshotBackground id — omit to let the host app pick a default. */
  backgroundId?: string;
}

export interface ExportResult {
  blob: Blob;
  /** Filename without extension — the host app applies its own naming rules. */
  filenameBase: string;
}

export interface PrismshotExporter {
  id: string;
  label: string;
  /** File extension this exporter produces, e.g. "png", "pdf". */
  extension: string;
  /** Browser-only for v1 — renders a DOM node to a downloadable result. */
  run: (node: HTMLElement) => Promise<ExportResult>;
}

/**
 * A plugin contributes zero or more items to each registry. `id` must be
 * globally unique among installed plugins — it's also used to group and
 * remove everything the plugin registered via `unregisterPlugin`.
 */
export interface PrismshotPlugin {
  id: string;
  name: string;
  version: string;
  themes?: PrismshotTheme[];
  backgrounds?: PrismshotBackground[];
  templates?: PrismshotTemplate[];
  exporters?: PrismshotExporter[];
}
