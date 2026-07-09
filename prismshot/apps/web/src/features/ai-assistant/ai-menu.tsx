"use client";

import {
  Button,
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@prismshot/ui";
import { Camera, MessageSquareText, Settings, Sparkles, Wand2 } from "lucide-react";
import * as React from "react";

import {
  activeSlide as selectActiveSlide,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";
import { CaptionDialog } from "./caption-dialog";
import { CodeActionDialog, type CodeActionMode } from "./code-action-dialog";
import { GenerateCodeDialog } from "./generate-dialog";
import { OcrDialog } from "./ocr-dialog";
import { AiSettingsDialog } from "./settings-dialog";

/** Top-bar entry point for every AI-assisted action — settings, generation, and the selected-code actions. */
export function AiMenu() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const selectedId = useUiStore(primarySelectedId);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const selectedCode = slide.elements.find((e) => e.id === selectedId && e.type === "code");

  const [settingsOpen, setSettingsOpen] = React.useState(false);
  const [generateOpen, setGenerateOpen] = React.useState(false);
  const [captionOpen, setCaptionOpen] = React.useState(false);
  const [ocrOpen, setOcrOpen] = React.useState(false);
  const [codeAction, setCodeAction] = React.useState<{
    open: boolean;
    mode: CodeActionMode;
    target: { id: string; code: string; language: string } | null;
  }>({ open: false, mode: "explain", target: null });

  const openCodeAction = (mode: CodeActionMode) => {
    if (!selectedCode || selectedCode.type !== "code") return;
    setCodeAction({
      open: true,
      mode,
      target: { id: selectedCode.id, code: selectedCode.snippet.code, language: selectedCode.snippet.language },
    });
  };

  const needSettings = () => setSettingsOpen(true);

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="sm">
            <Sparkles /> AI
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end">
          <DropdownMenuItem onClick={() => setGenerateOpen(true)}>
            <Wand2 /> Generate code…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuLabel>
            {selectedCode ? "Selected code" : "Selected code — select a code element"}
          </DropdownMenuLabel>
          <DropdownMenuItem disabled={!selectedCode} onClick={() => openCodeAction("explain")}>
            Explain
          </DropdownMenuItem>
          <DropdownMenuItem disabled={!selectedCode} onClick={() => openCodeAction("improve")}>
            Improve
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setCaptionOpen(true)}>
            <MessageSquareText /> Caption & social post…
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setOcrOpen(true)}>
            <Camera /> Code from screenshot…
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setSettingsOpen(true)}>
            <Settings /> AI settings…
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      <AiSettingsDialog open={settingsOpen} onOpenChange={setSettingsOpen} />
      <GenerateCodeDialog open={generateOpen} onOpenChange={setGenerateOpen} onNeedSettings={needSettings} />
      <CaptionDialog open={captionOpen} onOpenChange={setCaptionOpen} onNeedSettings={needSettings} />
      <OcrDialog open={ocrOpen} onOpenChange={setOcrOpen} onNeedSettings={needSettings} />
      <CodeActionDialog
        open={codeAction.open}
        onOpenChange={(open) => setCodeAction((s) => ({ ...s, open }))}
        mode={codeAction.mode}
        target={codeAction.target}
      />
    </>
  );
}
