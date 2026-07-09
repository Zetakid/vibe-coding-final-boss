"use client";

import {
  Button,
  Separator,
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@prismshot/ui";
import { FolderOpen, Moon, PanelLeft, Redo2, Sun, Undo2 } from "lucide-react";
import Link from "next/link";
import * as React from "react";
import { useStore } from "zustand";

import { AiMenu } from "@/features/ai-assistant";
import { CodeEditorPanel } from "@/features/edit-code/code-editor-panel";
import { ExportMenu } from "@/features/export-image/export-menu";
import { Inspector } from "@/features/style-card/inspector";
import { TemplateGallery } from "@/features/templates/template-gallery";
import { useAppTheme } from "@/shared/hooks/use-app-theme";
import { useProjectSync } from "@/shared/hooks/use-project-sync";
import { redo, undo, useEditorStore } from "@/shared/stores/editor-store";
import { Logo } from "@/shared/ui/logo";
import { SavedIndicator } from "@/shared/ui/saved-indicator";
import { EditorCanvas, exportFrameRef, getElementNode } from "@/widgets/editor-canvas";
import { ElementToolbar } from "@/widgets/element-toolbar/element-toolbar";
import { PlaybackBar } from "@/widgets/playback-bar/playback-bar";
import { PresentMode } from "@/widgets/present-mode/present-mode";
import { SlideStrip } from "@/widgets/slide-strip/slide-strip";

function IconAction({
  label,
  onClick,
  disabled,
  active,
  children,
}: {
  label: string;
  onClick: () => void;
  disabled?: boolean;
  active?: boolean;
  children: React.ReactNode;
}) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <Button
          variant={active ? "secondary" : "ghost"}
          size="icon"
          aria-label={label}
          disabled={disabled}
          onClick={onClick}
        >
          {children}
        </Button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export default function EditorPage() {
  const canUndo = useStore(useEditorStore.temporal, (s) => s.pastStates.length > 0);
  const canRedo = useStore(useEditorStore.temporal, (s) => s.futureStates.length > 0);
  const [codePanelOpen, setCodePanelOpen] = React.useState(false);
  const [presenting, setPresenting] = React.useState(false);
  const { theme, toggle } = useAppTheme();
  useProjectSync();

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const mod = e.metaKey || e.ctrlKey;
      if (!mod || e.key.toLowerCase() !== "z") return;
      const target = e.target as HTMLElement;
      // Let Monaco and text fields own their local undo while focused.
      if (target?.closest?.(".monaco-editor") || target?.tagName === "INPUT") return;
      if (target?.tagName === "TEXTAREA") return;
      e.preventDefault();
      if (e.shiftKey) redo();
      else undo();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <TooltipProvider>
      {/* `overflow-hidden` here is a defensive backstop: the app shell itself
          should never scroll as a whole — only specific panels (the inspector
          sidebar, the canvas stage) scroll internally. Without it, a tall
          panel deep in the tree can leak scrollable overflow up to the
          document, revealing blank space below the shell once scrolled. */}
      <div className="flex h-dvh flex-col overflow-hidden">
        <header className="flex h-12 shrink-0 items-center gap-2 border-b border-border bg-surface px-4">
          <Link href="/" aria-label="Prismshot home">
            <Logo className="text-sm" />
          </Link>
          <Separator orientation="vertical" className="mx-1 h-5" />
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="My projects" asChild>
                <Link href="/projects">
                  <FolderOpen />
                </Link>
              </Button>
            </TooltipTrigger>
            <TooltipContent>My projects</TooltipContent>
          </Tooltip>
          <IconAction
            label="Advanced editor"
            active={codePanelOpen}
            onClick={() => setCodePanelOpen((v) => !v)}
          >
            <PanelLeft />
          </IconAction>
          <IconAction label="Undo (⌘Z)" disabled={!canUndo} onClick={undo}>
            <Undo2 />
          </IconAction>
          <IconAction label="Redo (⇧⌘Z)" disabled={!canRedo} onClick={redo}>
            <Redo2 />
          </IconAction>
          <Separator orientation="vertical" className="mx-1 h-5" />
          <TemplateGallery />
          <div className="ml-auto flex items-center gap-3">
            <SavedIndicator />
            <IconAction label={theme === "dark" ? "Light mode" : "Dark mode"} onClick={toggle}>
              {theme === "dark" ? <Sun /> : <Moon />}
            </IconAction>
            <AiMenu />
            <ExportMenu getNode={() => exportFrameRef.current} getSelectedNode={getElementNode} />
          </div>
        </header>

        <div className="flex min-h-0 flex-1">
          <ElementToolbar />

          {codePanelOpen && (
            <section className="flex w-[420px] shrink-0 flex-col border-r border-border">
              <div className="border-b border-border px-4 py-2 font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">
                Advanced editor
              </div>
              <div className="min-h-0 flex-1">
                <CodeEditorPanel />
              </div>
            </section>
          )}

          <div className="flex min-h-0 min-w-0 flex-1 flex-col">
            <EditorCanvas />
            <PlaybackBar onPresent={() => setPresenting(true)} />
            <SlideStrip />
          </div>

          <Inspector />
        </div>

        {presenting && <PresentMode onExit={() => setPresenting(false)} />}
      </div>
    </TooltipProvider>
  );
}
