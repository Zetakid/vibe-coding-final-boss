"use client";

import { cn } from "@prismshot/ui";
import * as React from "react";
import { codeToHtml } from "shiki";

import { LANGUAGE_ICON_SLUGS, type SnippetDoc } from "@/entities/snippet";
import { backgroundStyle, NOISE_DATA_URI } from "@/shared/lib/background";
import { BrandIcon } from "@/shared/ui/logo";

/** Perceived-luminance check so the caret/title contrast with the theme background. */
function isDark(hex: string): boolean {
  const m = /^#?([0-9a-f]{6})/i.exec(hex);
  if (!m?.[1]) return true;
  const n = parseInt(m[1], 16);
  const [r, g, b] = [(n >> 16) & 255, (n >> 8) & 255, n & 255];
  return 0.299 * r! + 0.587 * g! + 0.114 * b! < 140;
}

function LangIcon({ language }: { language: string }) {
  const slug = LANGUAGE_ICON_SLUGS[language];
  if (!slug) return null;
  // theSVG ships `default` (full color) for every icon; light/dark variants are
  // only available for some brands, so the colored mark is the reliable choice —
  // and it reads like a real editor file tab.
  return <BrandIcon slug={slug} variant="default" alt="" className="size-3.5" />;
}

function TitleInput({
  value,
  dark,
  editable,
  onChange,
  className,
}: {
  value: string;
  dark: boolean;
  editable: boolean;
  onChange?: (title: string) => void;
  className?: string;
}) {
  if (!editable) {
    return <span className={className}>{value}</span>;
  }
  return (
    <input
      value={value}
      onChange={(e) => onChange?.(e.target.value)}
      placeholder="filename.ext"
      spellCheck={false}
      aria-label="Snippet title"
      className={cn(
        "min-w-8 rounded-sm border-none bg-transparent text-center outline-none",
        "focus:ring-1",
        dark ? "focus:ring-white/30 placeholder:text-white/25" : "focus:ring-black/30 placeholder:text-black/25",
        className,
      )}
      style={{ width: `${Math.max(value.length + 2, 10)}ch` }}
    />
  );
}

export interface CodeCardProps {
  doc: SnippetDoc;
  /** Ref to the outer frame — the export target. */
  frameRef?: React.Ref<HTMLDivElement>;
  /** Enables click-to-type on the card and click-to-rename in the header. */
  editable?: boolean;
  onCodeChange?: (code: string) => void;
  onTitleChange?: (title: string) => void;
  /**
   * 1-indexed inclusive line range to spotlight (animation timeline cue) —
   * transient playback state, never part of the persisted document.
   */
  highlightLines?: [number, number] | null;
}

/** Shiki decoration covering an entire 1-indexed inclusive line range. */
function lineHighlightDecorations(code: string, range: [number, number] | null) {
  if (!range) return [];
  const lines = code.split("\n");
  const [from, to] = range;
  const start = Math.max(1, from);
  const end = Math.min(lines.length, to);
  if (start > end) return [];
  const startOffset = lines.slice(0, start - 1).reduce((n, l) => n + l.length + 1, 0);
  const endOffset = lines.slice(0, end).reduce((n, l) => n + l.length + 1, 0) - 1;
  return [{ start: startOffset, end: Math.max(startOffset, endOffset), properties: { class: "highlighted" } }];
}

/**
 * The rendered snippet card: background frame + chrome + Shiki-highlighted code.
 * Editing happens directly on the card: a transparent textarea overlays the
 * highlighted code with identical font metrics, so the caret sits on the glyphs.
 * This exact DOM is exported, so preview and output always match.
 */
export function CodeCard({
  doc,
  frameRef,
  editable = false,
  onCodeChange,
  onTitleChange,
  highlightLines,
}: CodeCardProps) {
  const [html, setHtml] = React.useState<string>("");
  const [codeBg, setCodeBg] = React.useState<string>("#0d1117");

  React.useEffect(() => {
    let cancelled = false;
    const code = doc.code || " ";
    codeToHtml(code, {
      lang: doc.language,
      theme: doc.themeId,
      decorations: lineHighlightDecorations(code, highlightLines ?? null),
    })
      .then((out) => {
        if (cancelled) return;
        setHtml(out);
        const bg = /background-color:\s*(#[0-9a-fA-F]{3,8}|[a-z]+)/.exec(out)?.[1];
        if (bg) setCodeBg(bg);
        // Deterministic exporters (GIF) wait on this to know the frame is painted.
        requestAnimationFrame(() => window.dispatchEvent(new CustomEvent("prismshot:card-rendered")));
      })
      .catch(() => setHtml(`<pre class="shiki"><code>${doc.code}</code></pre>`));
    return () => {
      cancelled = true;
    };
    // highlightLines is a fresh tuple each render — depend on its primitive
    // values so re-highlighting only happens when the range actually changes.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [doc.code, doc.language, doc.themeId, highlightLines?.[0], highlightLines?.[1]]);

  const dark = isDark(codeBg);
  const chromeText = dark ? "text-white/50" : "text-black/50";

  const header = (() => {
    switch (doc.chrome) {
      case "window":
        return (
          <div className="relative flex h-10 items-center gap-2 px-4">
            <span className="size-3 rounded-full bg-[#ff5f57]" />
            <span className="size-3 rounded-full bg-[#febc2e]" />
            <span className="size-3 rounded-full bg-[#28c840]" />
            <span
              className={cn(
                "absolute left-1/2 flex -translate-x-1/2 items-center gap-1.5 text-xs",
                chromeText,
              )}
            >
              <LangIcon language={doc.language} />
              <TitleInput value={doc.title} dark={dark} editable={editable} onChange={onTitleChange} />
            </span>
          </div>
        );
      case "terminal":
        return (
          <div className={cn("flex h-9 items-center gap-2 px-4 font-mono text-xs", chromeText)}>
            <span className="text-emerald-400">➜</span>
            <TitleInput
              value={doc.title}
              dark={dark}
              editable={editable}
              onChange={onTitleChange}
              className="text-left"
            />
          </div>
        );
      case "editor":
        return (
          <div className="flex h-9 items-end px-3">
            <div
              className={cn(
                "flex items-center gap-1.5 rounded-t-md px-4 py-1.5 text-xs",
                dark ? "bg-white/10 text-white/80" : "bg-black/10 text-black/80",
              )}
            >
              <LangIcon language={doc.language} />
              <TitleInput value={doc.title} dark={dark} editable={editable} onChange={onTitleChange} />
            </div>
          </div>
        );
      default:
        return null;
    }
  })();

  const frameStyle: React.CSSProperties = {
    padding: doc.padding,
    ...backgroundStyle(doc.background),
  };

  const shadowAlpha = doc.shadow / 100;
  const cardStyle: React.CSSProperties = {
    borderRadius: doc.radius,
    backgroundColor: codeBg,
    boxShadow:
      doc.shadow > 0
        ? `0 ${8 + shadowAlpha * 24}px ${16 + shadowAlpha * 48}px rgba(0,0,0,${0.25 + shadowAlpha * 0.35})`
        : "none",
  };

  const codeTypography: React.CSSProperties = {
    fontSize: doc.fontSize,
    lineHeight: 1.6,
    fontFamily: "var(--font-geist-mono, ui-monospace, monospace)",
    fontVariantLigatures: doc.ligatures ? "normal" : "none",
  };

  const handleTab = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key !== "Tab") return;
    e.preventDefault();
    const el = e.currentTarget;
    const { selectionStart, selectionEnd, value } = el;
    const next = `${value.slice(0, selectionStart)}  ${value.slice(selectionEnd)}`;
    onCodeChange?.(next);
    requestAnimationFrame(() => {
      el.selectionStart = el.selectionEnd = selectionStart + 2;
    });
  };

  return (
    <div ref={frameRef} style={frameStyle} className="relative" data-export-frame>
      {doc.background.noise && doc.background.type !== "transparent" && (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{ backgroundImage: NOISE_DATA_URI, opacity: 0.4, mixBlendMode: "overlay" }}
        />
      )}
      <div className="relative min-w-72 overflow-hidden" style={cardStyle}>
        {header}
        <div className="relative">
          <div
            className={cn(
              "code-surface px-5 pb-5",
              doc.chrome === "none" && "pt-5",
              doc.lineNumbers && "with-line-numbers",
            )}
            style={codeTypography}
            dangerouslySetInnerHTML={{ __html: html }}
          />
          {editable && (
            <textarea
              value={doc.code}
              onChange={(e) => onCodeChange?.(e.target.value)}
              onKeyDown={handleTab}
              spellCheck={false}
              autoCapitalize="off"
              autoComplete="off"
              wrap="off"
              aria-label="Code"
              data-no-export
              className={cn(
                "absolute inset-0 resize-none overflow-hidden whitespace-pre bg-transparent pb-5 pr-5 text-transparent outline-none",
                doc.chrome === "none" && "pt-5",
              )}
              style={{
                ...codeTypography,
                caretColor: dark ? "#ffffff" : "#000000",
                paddingLeft: doc.lineNumbers ? "calc(1.25rem + 3.4em)" : "1.25rem",
              }}
            />
          )}
        </div>
        {doc.watermark && (
          <div className={cn("px-5 pb-3 text-right text-[10px]", dark ? "text-white/30" : "text-black/30")}>
            made with Prismshot
          </div>
        )}
      </div>
    </div>
  );
}
