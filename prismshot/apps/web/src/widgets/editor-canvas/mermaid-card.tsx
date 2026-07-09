"use client";

import { cn } from "@prismshot/ui";
import * as React from "react";

import type { MermaidTheme } from "@/entities/scene";

/**
 * Mermaid is a large, DOM-only library (it manipulates SVG/DOM directly and
 * has no meaningful server-side rendering path here), so it's loaded lazily
 * on first use — same pattern as `pptxgenjs` and `gifenc` elsewhere in this
 * app — rather than imported at module scope. Cached across every
 * `MermaidCard` instance so re-selecting or duplicating diagrams doesn't
 * re-fetch/re-init the library each time.
 */
let mermaidModule: Promise<typeof import("mermaid")> | null = null;
function loadMermaid() {
  mermaidModule ??= import("mermaid");
  return mermaidModule;
}

let nextRenderId = 0;

export interface MermaidCardProps {
  code: string;
  theme: MermaidTheme;
  width: number;
}

/**
 * Renders Mermaid diagram source to an inline SVG. Sized to `width` — height
 * follows the diagram's own aspect ratio once rendered, same convention as
 * `ImageElementView`. Wrapped in a solid panel (light for the "default"
 * theme, dark for "dark") because Mermaid's own SVG background is
 * transparent and its text/line colors assume a plain page behind it — on
 * an arbitrary gradient/mesh slide background that would often be
 * unreadable without one.
 */
export function MermaidCard({ code, theme, width }: MermaidCardProps) {
  const [svg, setSvg] = React.useState<string>("");
  const [error, setError] = React.useState<string | null>(null);
  const renderIdRef = React.useRef(`prismshot-mermaid-${(nextRenderId++).toString(36)}`);

  React.useEffect(() => {
    let cancelled = false;
    loadMermaid()
      .then(async ({ default: mermaid }) => {
        // Mermaid's theme is a global config, applied fresh right before each
        // render — fine for the common case of one diagram rendering at a
        // time; two diagrams with *different* themes re-rendering in the same
        // tick could theoretically race, an accepted edge case for now.
        mermaid.initialize({ startOnLoad: false, securityLevel: "strict", theme });
        const { svg: out } = await mermaid.render(renderIdRef.current, code.trim() || " ");
        if (cancelled) return;
        setSvg(out);
        setError(null);
        // Matches CodeCard's convention: lets deterministic exporters know a
        // repaint just happened.
        requestAnimationFrame(() => window.dispatchEvent(new CustomEvent("prismshot:card-rendered")));
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Couldn't render this diagram.");
      });
    return () => {
      cancelled = true;
    };
  }, [code, theme]);

  const dark = theme === "dark";

  return (
    <div
      className={cn(
        "overflow-hidden rounded-xl border p-4 shadow-lg",
        dark ? "border-white/10 bg-[#1e1e2e]" : "border-black/5 bg-white",
      )}
      style={{ width }}
    >
      {error ? (
        <div
          className={cn(
            "whitespace-pre-wrap font-mono text-[11px] leading-snug",
            dark ? "text-red-300" : "text-red-600",
          )}
        >
          {error}
        </div>
      ) : (
        <div
          role="img"
          aria-label="Mermaid diagram"
          className="[&_svg]:h-auto [&_svg]:w-full"
          // Mermaid returns a trusted, locally-rendered SVG string (no
          // remote/user HTML) — same trust boundary as Shiki's `codeToHtml`
          // output in CodeCard.
          dangerouslySetInnerHTML={{ __html: svg }}
        />
      )}
    </div>
  );
}
