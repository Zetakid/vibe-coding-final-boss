"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Label,
  Textarea,
} from "@prismshot/ui";
import { Sparkles } from "lucide-react";
import * as React from "react";

import { makeCodeElement } from "@/entities/scene";
import { LANGUAGES } from "@/entities/snippet";
import { AiError, callClaudeText } from "@/shared/lib/ai/client";
import { buildGeneratePrompt, buildGenerateSystemPrompt, extractCodeBlock } from "@/shared/lib/ai/prompts";
import { useAiStore } from "@/shared/stores/ai-store";
import { activeSlide as selectActiveSlide, useEditorStore } from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function GenerateCodeDialog({
  open,
  onOpenChange,
  onNeedSettings,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onNeedSettings: () => void;
}) {
  const apiKey = useAiStore((s) => s.apiKey);
  const model = useAiStore((s) => s.model);
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateCodeSnippet = useEditorStore((s) => s.updateCodeSnippet);
  const addElement = useEditorStore((s) => s.addElement);
  const select = useUiStore((s) => s.select);
  const selectedId = useUiStore(primarySelectedId);

  const slide = selectActiveSlide({ doc, activeSlideId });
  const selectedCode = slide.elements.find((e) => e.id === selectedId && e.type === "code");

  const [description, setDescription] = React.useState("");
  const [language, setLanguage] = React.useState(selectedCode?.type === "code" ? selectedCode.snippet.language : "typescript");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setError(null);
    if (!apiKey) onNeedSettings();
  }, [open, apiKey, onNeedSettings]);

  const generate = async () => {
    if (!description.trim() || busy) return;
    setBusy(true);
    setError(null);
    try {
      const languageLabel = LANGUAGES.find((l) => l.id === language)?.label ?? language;
      const response = await callClaudeText({
        apiKey,
        model,
        system: buildGenerateSystemPrompt(),
        prompt: buildGeneratePrompt(description.trim(), languageLabel),
      });
      const { code, language: detected } = extractCodeBlock(response);
      const finalLanguage = (detected && LANGUAGES.some((l) => l.id === detected) ? detected : language) as string;

      if (selectedCode?.type === "code") {
        updateCodeSnippet(selectedCode.id, { code, language: finalLanguage });
      } else {
        const el = makeCodeElement({ x: 140, y: 100 });
        el.snippet.code = code;
        el.snippet.language = finalLanguage;
        addElement(el);
        select(el.id);
      }
      setDescription("");
      onOpenChange(false);
    } catch (err) {
      setError(err instanceof AiError ? err.message : "Something went wrong generating that code.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Generate code</DialogTitle>
          <DialogDescription>
            {selectedCode
              ? "Replaces the selected code element's snippet."
              : "Adds a new code element to this slide."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">Language</Label>
            <select className={selectClass} value={language} onChange={(e) => setLanguage(e.target.value)}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>
                  {l.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">What should it do?</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="e.g. a debounce function with a cancel method"
              rows={4}
              autoFocus
            />
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter>
          <Button onClick={generate} disabled={busy || !description.trim() || !apiKey}>
            <Sparkles /> {busy ? "Generating…" : "Generate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
