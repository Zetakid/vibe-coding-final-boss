"use client";

import MonacoEditor from "@monaco-editor/react";

import { LANGUAGES } from "@/entities/snippet";
import { activeSlide, firstCodeElement, useEditorStore } from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";

/**
 * Monaco advanced panel. Targets the selected code element,
 * falling back to the first code element on the active slide.
 */
export function CodeEditorPanel() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateCodeSnippet = useEditorStore((s) => s.updateCodeSnippet);
  const selectedId = useUiStore(primarySelectedId);

  const slide = activeSlide({ doc, activeSlideId });
  const selected = slide.elements.find((e) => e.id === selectedId && e.type === "code");
  const target = (selected?.type === "code" ? selected : undefined) ?? firstCodeElement(slide);

  if (!target) {
    return (
      <div className="p-4 text-sm text-muted-foreground">
        Add a code block to this slide to edit it here.
      </div>
    );
  }

  const sn = target.snippet;
  const monacoLang = LANGUAGES.find((l) => l.id === sn.language)?.monaco ?? "plaintext";

  return (
    <MonacoEditor
      height="100%"
      language={monacoLang}
      theme="vs-dark"
      path={target.id}
      value={sn.code}
      onChange={(value) => updateCodeSnippet(target.id, { code: value ?? "" })}
      options={{
        minimap: { enabled: false },
        fontSize: sn.fontSize,
        fontLigatures: sn.ligatures,
        fontFamily: "ui-monospace, 'SF Mono', Menlo, monospace",
        lineNumbers: "on",
        wordWrap: "on",
        scrollBeyondLastLine: false,
        renderLineHighlight: "none",
        padding: { top: 12, bottom: 12 },
        automaticLayout: true,
        tabSize: 2,
      }}
      loading={<div className="p-4 text-sm text-muted-foreground">Loading editor…</div>}
    />
  );
}
