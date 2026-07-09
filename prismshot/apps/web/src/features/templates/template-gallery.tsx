"use client";

import { backgroundRegistry, templateRegistry, type PrismshotTemplate } from "@prismshot/plugin-sdk";
import {
  Badge,
  Button,
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  cn,
} from "@prismshot/ui";
import { LayoutTemplate } from "lucide-react";
import * as React from "react";

import { isLightTheme, TEMPLATES, type Template } from "@/entities/snippet";
import { backgroundStyle } from "@/shared/lib/background";
import { useEditorStore } from "@/shared/stores/editor-store";
import { primarySelectedId, useUiStore } from "@/shared/stores/ui-store";

const TEMPLATE_CATEGORIES = ["social", "docs", "terminal", "minimal"] as const;

function asTemplateCategory(category: string): Template["category"] {
  return (TEMPLATE_CATEGORIES as readonly string[]).includes(category)
    ? (category as Template["category"])
    : "social";
}

/**
 * Plugin templates only specify theme + an optional background reference —
 * everything else (chrome, spacing, type scale) gets a sensible default so
 * they render as complete, applicable templates in the same gallery.
 */
function adaptPluginTemplate(t: PrismshotTemplate): Template {
  const bg = t.backgroundId ? backgroundRegistry.get(t.backgroundId) : undefined;
  return {
    id: t.id,
    name: t.name,
    description: t.description,
    category: asTemplateCategory(t.category),
    style: {
      themeId: t.themeId,
      chrome: "window",
      background: {
        type: bg?.type ?? "gradient",
        color: bg?.color ?? "#1c1917",
        from: bg?.from ?? bg?.color ?? "#f59e0b",
        to: bg?.to ?? bg?.color ?? "#e11d48",
        angle: bg?.angle ?? 135,
      },
      padding: 64,
      radius: 14,
      shadow: 60,
      fontSize: 15,
      lineNumbers: false,
      ligatures: true,
      watermark: false,
    },
  };
}

function TemplatePreview({ template }: { template: Template }) {
  const { style } = template;
  const light = isLightTheme(style.themeId);
  return (
    <div
      className="checkerboard flex aspect-video items-center justify-center overflow-hidden rounded-md border border-border"
      aria-hidden
    >
      <div className="flex size-full items-center justify-center" style={backgroundStyle(style.background)}>
        <div
          className={cn("h-1/2 w-2/3 rounded-md shadow-md", light ? "bg-white" : "bg-[#16181d]")}
          style={{ borderRadius: Math.max(4, style.radius / 2) }}
        >
          {style.chrome === "window" && (
            <div className="flex gap-1 p-1.5">
              <span className="size-1.5 rounded-full bg-[#ff5f57]" />
              <span className="size-1.5 rounded-full bg-[#febc2e]" />
              <span className="size-1.5 rounded-full bg-[#28c840]" />
            </div>
          )}
          <div className="flex flex-col gap-1 px-2 pt-1">
            <div className={cn("h-1 w-3/4 rounded", light ? "bg-black/20" : "bg-white/25")} />
            <div className={cn("h-1 w-1/2 rounded", light ? "bg-black/15" : "bg-white/15")} />
            <div className={cn("h-1 w-2/3 rounded", light ? "bg-black/10" : "bg-white/10")} />
          </div>
        </div>
      </div>
    </div>
  );
}

export function TemplateGallery() {
  const applyTemplate = useEditorStore((s) => s.applyTemplate);
  const selectedId = useUiStore(primarySelectedId);
  const [open, setOpen] = React.useState(false);

  const pluginTemplates = templateRegistry
    .list()
    .filter((t) => !TEMPLATES.some((builtin) => builtin.id === t.id))
    .map(adaptPluginTemplate);
  const templates = [...TEMPLATES, ...pluginTemplates];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button variant="ghost" size="sm">
          <LayoutTemplate /> Templates
        </Button>
      </DialogTrigger>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Templates</DialogTitle>
          <DialogDescription>
            Applies the look only — your code, title, and language stay untouched.
          </DialogDescription>
        </DialogHeader>
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          {templates.map((t) => (
            <button
              key={t.id}
              type="button"
              className="group flex flex-col gap-2 rounded-lg p-2 text-left transition-colors hover:bg-secondary/60 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
              onClick={() => {
                applyTemplate(t.style, selectedId);
                setOpen(false);
              }}
            >
              <TemplatePreview template={t} />
              <div className="flex items-center gap-2">
                <span className="text-sm font-medium">{t.name}</span>
                <Badge variant="outline" className="text-[10px]">
                  {t.category}
                </Badge>
              </div>
              <span className="text-xs text-muted-foreground">{t.description}</span>
            </button>
          ))}
        </div>
      </DialogContent>
    </Dialog>
  );
}
