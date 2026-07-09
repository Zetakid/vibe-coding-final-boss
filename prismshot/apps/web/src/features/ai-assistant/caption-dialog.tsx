"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
} from "@prismshot/ui";
import { Check, Clipboard, Plus, Sparkles } from "lucide-react";
import * as React from "react";

import { makeTextElement } from "@/entities/scene";
import { LANGUAGES } from "@/entities/snippet";
import { AiError, callClaudeText } from "@/shared/lib/ai/client";
import { buildCaptionPrompt, buildCaptionSystemPrompt, type CaptionKind } from "@/shared/lib/ai/prompts";
import { useAiStore } from "@/shared/stores/ai-store";
import {
  activeSlide as selectActiveSlide,
  firstCodeElement,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { useUiStore } from "@/shared/stores/ui-store";

export function CaptionDialog({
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
  const addElement = useEditorStore((s) => s.addElement);
  const select = useUiStore((s) => s.select);

  const slide = selectActiveSlide({ doc, activeSlideId });
  const codeEl = firstCodeElement(slide);

  const [kind, setKind] = React.useState<CaptionKind>("caption");
  const [result, setResult] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setResult("");
    setError(null);
    if (!apiKey) onNeedSettings();
  }, [open, apiKey, onNeedSettings]);

  const generate = async () => {
    if (!codeEl || busy) return;
    setBusy(true);
    setError(null);
    try {
      const languageLabel = LANGUAGES.find((l) => l.id === codeEl.snippet.language)?.label ?? codeEl.snippet.language;
      const response = await callClaudeText({
        apiKey,
        model,
        system: buildCaptionSystemPrompt(),
        prompt: buildCaptionPrompt(codeEl.snippet.code, languageLabel, kind),
      });
      setResult(response.replace(/^["']|["']$/g, ""));
    } catch (err) {
      setError(err instanceof AiError ? err.message : "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  const addAsText = () => {
    if (!result) return;
    const el = makeTextElement({ x: 120, y: 40, text: result, fontSize: kind === "caption" ? 28 : 18 });
    addElement(el);
    select(el.id);
    onOpenChange(false);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-lg">
        <DialogHeader>
          <DialogTitle>Caption & social post</DialogTitle>
          <DialogDescription>
            {codeEl
              ? "Generated from this slide's code snippet."
              : "Add a code element to this slide first — there's nothing to write about yet."}
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <Tabs value={kind} onValueChange={(v) => setKind(v as CaptionKind)}>
            <TabsList className="w-full">
              <TabsTrigger value="caption" className="flex-1 text-xs">
                Slide caption
              </TabsTrigger>
              <TabsTrigger value="social" className="flex-1 text-xs">
                Social post
              </TabsTrigger>
            </TabsList>
          </Tabs>

          <Textarea
            value={result}
            onChange={(e) => setResult(e.target.value)}
            placeholder="Generated text will appear here — feel free to edit it."
            rows={4}
          />

          {error && <p className="text-xs text-destructive">{error}</p>}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={copy} disabled={!result}>
            {copied ? <Check /> : <Clipboard />} {copied ? "Copied" : "Copy"}
          </Button>
          <Button variant="outline" onClick={addAsText} disabled={!result}>
            <Plus /> Add as text
          </Button>
          <Button onClick={generate} disabled={busy || !codeEl || !apiKey}>
            <Sparkles /> {busy ? "Generating…" : "Generate"}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
