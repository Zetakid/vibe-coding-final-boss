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
} from "@prismshot/ui";
import { ImageUp, Sparkles } from "lucide-react";
import * as React from "react";

import { makeCodeElement } from "@/entities/scene";
import { LANGUAGES } from "@/entities/snippet";
import { AiError, callClaudeVision } from "@/shared/lib/ai/client";
import { buildOcrPrompt, buildOcrSystemPrompt, extractCodeBlock } from "@/shared/lib/ai/prompts";
import { useAiStore } from "@/shared/stores/ai-store";
import {
  activeSlide as selectActiveSlide,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

export function OcrDialog({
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

  const [imageDataUrl, setImageDataUrl] = React.useState<string | null>(null);
  const [code, setCode] = React.useState<string | null>(null);
  const [language, setLanguage] = React.useState<string | null>(null);
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  React.useEffect(() => {
    if (!open) return;
    setImageDataUrl(null);
    setCode(null);
    setLanguage(null);
    setError(null);
    if (!apiKey) onNeedSettings();
  }, [open, apiKey, onNeedSettings]);

  const onFile = (file: File) => {
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Image is larger than 4 MB — please pick a smaller one.");
      return;
    }
    setError(null);
    setCode(null);
    const reader = new FileReader();
    reader.onload = () => setImageDataUrl(String(reader.result));
    reader.readAsDataURL(file);
  };

  const extract = async () => {
    if (!imageDataUrl || busy) return;
    setBusy(true);
    setError(null);
    try {
      const response = await callClaudeVision({
        apiKey,
        model,
        system: buildOcrSystemPrompt(),
        prompt: buildOcrPrompt(),
        imageDataUrl,
      });
      const { code: extracted, language: detected } = extractCodeBlock(response);
      setCode(extracted);
      setLanguage(detected && LANGUAGES.some((l) => l.id === detected) ? detected : null);
    } catch (err) {
      setError(err instanceof AiError ? err.message : "Something went wrong reading that screenshot.");
    } finally {
      setBusy(false);
    }
  };

  const insert = (replaceSelected: boolean) => {
    if (!code) return;
    const finalLanguage = language ?? "typescript";
    if (replaceSelected && selectedCode?.type === "code") {
      updateCodeSnippet(selectedCode.id, { code, language: finalLanguage });
    } else {
      const el = makeCodeElement({ x: 140, y: 100 });
      el.snippet.code = code;
      el.snippet.language = finalLanguage;
      addElement(el);
      select(el.id);
    }
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>Code from screenshot</DialogTitle>
          <DialogDescription>Upload a screenshot of code and Claude will transcribe it.</DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">Screenshot</Label>
            <label className="flex h-24 cursor-pointer flex-col items-center justify-center gap-1 rounded-md border border-dashed border-input text-xs text-muted-foreground transition-colors hover:border-ring/60 hover:text-foreground">
              {imageDataUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={imageDataUrl} alt="" className="max-h-20 rounded" />
              ) : (
                <>
                  <ImageUp className="size-5" />
                  Click to upload an image
                </>
              )}
              <input
                type="file"
                accept="image/*"
                className="sr-only"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  e.target.value = "";
                  if (file) onFile(file);
                }}
              />
            </label>
          </div>

          {code !== null && (
            <div className="max-h-64 overflow-y-auto rounded-md border border-border bg-secondary/30 p-3">
              <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">{code}</pre>
            </div>
          )}

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          {code === null ? (
            <Button onClick={extract} disabled={busy || !imageDataUrl || !apiKey}>
              <Sparkles /> {busy ? "Reading…" : "Extract code"}
            </Button>
          ) : (
            <>
              {selectedCode?.type === "code" && (
                <Button variant="outline" onClick={() => insert(true)}>
                  Replace selected
                </Button>
              )}
              <Button onClick={() => insert(false)}>Insert as new element</Button>
            </>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
