"use client";

import {
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Input,
  Label,
} from "@prismshot/ui";
import * as React from "react";

import { CLAUDE_MODELS, useAiStore } from "@/shared/stores/ai-store";

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

export function AiSettingsDialog({ open, onOpenChange }: { open: boolean; onOpenChange: (open: boolean) => void }) {
  const apiKey = useAiStore((s) => s.apiKey);
  const model = useAiStore((s) => s.model);
  const setApiKey = useAiStore((s) => s.setApiKey);
  const clearApiKey = useAiStore((s) => s.clearApiKey);
  const setModel = useAiStore((s) => s.setModel);
  const [draft, setDraft] = React.useState(apiKey);

  React.useEffect(() => {
    if (open) setDraft(apiKey);
  }, [open, apiKey]);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>AI settings</DialogTitle>
          <DialogDescription>
            Bring your own Anthropic API key. It's stored only in this browser and sent nowhere but
            api.anthropic.com — there's no Prismshot server involved.
          </DialogDescription>
        </DialogHeader>

        <div className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="ai-key" className="text-xs text-muted-foreground">
              Anthropic API key
            </Label>
            <Input
              id="ai-key"
              type="password"
              autoComplete="off"
              spellCheck={false}
              placeholder="sk-ant-…"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
            />
            <p className="text-xs text-muted-foreground">
              Get one at{" "}
              <a
                href="https://console.anthropic.com/settings/keys"
                target="_blank"
                rel="noreferrer"
                className="underline underline-offset-2"
              >
                console.anthropic.com
              </a>
              .
            </p>
          </div>

          <div className="flex flex-col gap-2">
            <Label className="text-xs text-muted-foreground">Model</Label>
            <select className={selectClass} value={model} onChange={(e) => setModel(e.target.value as typeof model)}>
              {CLAUDE_MODELS.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        <DialogFooter className="gap-2 sm:gap-2">
          {apiKey && (
            <Button
              variant="ghost"
              onClick={() => {
                clearApiKey();
                setDraft("");
              }}
            >
              Remove key
            </Button>
          )}
          <Button
            onClick={() => {
              setApiKey(draft);
              onOpenChange(false);
            }}
            disabled={!draft.trim()}
          >
            Save
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
