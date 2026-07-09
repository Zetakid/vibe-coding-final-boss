"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@prismshot/ui";
import { Check, Clipboard } from "lucide-react";
import * as React from "react";

import { AiError, callClaudeText } from "@/shared/lib/ai/client";
import {
  buildExplainPrompt,
  buildExplainSystemPrompt,
  buildImprovePrompt,
  buildImproveSystemPrompt,
  extractCodeBlock,
} from "@/shared/lib/ai/prompts";
import { useAiStore } from "@/shared/stores/ai-store";
import { useEditorStore } from "@/shared/stores/editor-store";

export type CodeActionMode = "explain" | "improve";

interface CodeActionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  mode: CodeActionMode;
  /** Snapshot of the selected code element, captured by the caller when the action is invoked. */
  target: { id: string; code: string; language: string } | null;
}

export function CodeActionDialog({ open, onOpenChange, mode, target }: CodeActionDialogProps) {
  const apiKey = useAiStore((s) => s.apiKey);
  const model = useAiStore((s) => s.model);
  const updateCodeSnippet = useEditorStore((s) => s.updateCodeSnippet);

  const [busy, setBusy] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const [result, setResult] = React.useState<string | null>(null);
  const [copied, setCopied] = React.useState(false);

  React.useEffect(() => {
    if (!open || !target) return;
    setResult(null);
    setError(null);
    setBusy(true);
    const run =
      mode === "explain"
        ? callClaudeText({
            apiKey,
            model,
            system: buildExplainSystemPrompt(),
            prompt: buildExplainPrompt(target.code, target.language),
          })
        : callClaudeText({
            apiKey,
            model,
            system: buildImproveSystemPrompt(),
            prompt: buildImprovePrompt(target.code, target.language),
          });
    run
      .then((response) => setResult(mode === "improve" ? extractCodeBlock(response).code : response))
      .catch((err) => setError(err instanceof AiError ? err.message : "Something went wrong."))
      .finally(() => setBusy(false));
    // Re-run only when the dialog opens for a (possibly new) target — not on every keystroke elsewhere.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, target?.id, mode]);

  const apply = () => {
    if (!target || !result) return;
    updateCodeSnippet(target.id, { code: result });
    onOpenChange(false);
  };

  const copy = async () => {
    if (!result) return;
    await navigator.clipboard.writeText(result);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl">
        <DialogHeader>
          <DialogTitle>{mode === "explain" ? "Explain code" : "Improve code"}</DialogTitle>
          <DialogDescription>
            {mode === "explain"
              ? "A plain-language summary of the selected code element."
              : "A proposed rewrite of the selected code element — review before applying."}
          </DialogDescription>
        </DialogHeader>

        <div className="max-h-96 overflow-y-auto rounded-md border border-border bg-secondary/30 p-3">
          {busy && <p className="text-sm text-muted-foreground">Thinking…</p>}
          {error && <p className="text-sm text-destructive">{error}</p>}
          {!busy && !error && result && (
            <pre className="whitespace-pre-wrap break-words font-mono text-xs leading-relaxed">{result}</pre>
          )}
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          <Button variant="outline" onClick={copy} disabled={!result}>
            {copied ? <Check /> : <Clipboard />} {copied ? "Copied" : "Copy"}
          </Button>
          {mode === "improve" && (
            <Button onClick={apply} disabled={!result}>
              Apply
            </Button>
          )}
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
