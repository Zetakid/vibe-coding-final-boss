"use client";

import {
  Button,
  ColorSwatchPicker,
  Input,
  Label,
  Separator,
  Slider,
  Switch,
  Tabs,
  TabsList,
  TabsTrigger,
  Textarea,
  cn,
} from "@prismshot/ui";
import { backgroundRegistry, themeRegistry } from "@prismshot/plugin-sdk";
import { ArrowDown, ArrowUp, ChevronsDown, ChevronsUp, Trash2 } from "lucide-react";
import * as React from "react";

import { CANVAS_PRESETS, type ArrowElement } from "@/entities/scene";
import {
  BACKGROUND_PRESETS,
  LANGUAGES,
  MESH_PRESETS,
  type ChromeStyle,
} from "@/entities/snippet";
import { defaultBentHandles } from "@/shared/lib/arrow-geometry";
import {
  activeSlide as selectActiveSlide,
  useEditorStore,
} from "@/shared/stores/editor-store";
import { useUiStore } from "@/shared/stores/ui-store";

const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <Label className="text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}

const selectClass =
  "h-9 w-full rounded-md border border-input bg-transparent px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring";

function swatchBackground(value: (typeof BACKGROUND_PRESETS)[number]["value"]): string {
  switch (value.type) {
    case "gradient":
      return `linear-gradient(135deg, ${value.from}, ${value.to})`;
    case "mesh":
      return MESH_PRESETS.find((m) => m.id === value.meshId)?.css ?? value.color;
    case "solid":
      return value.color;
    default:
      return "transparent";
  }
}

function DeleteElementButton({ id }: { id: string }) {
  const removeElement = useEditorStore((s) => s.removeElement);
  const clear = useUiStore((s) => s.clear);
  return (
    <Button
      variant="destructive"
      size="sm"
      onClick={() => {
        removeElement(id);
        clear();
      }}
    >
      <Trash2 /> Delete element
    </Button>
  );
}

/** Bring forward/backward (single element) or to front/back (whole selection). */
function ZOrderControls({ ids }: { ids: string[] }) {
  const bringToFront = useEditorStore((s) => s.bringToFront);
  const sendToBack = useEditorStore((s) => s.sendToBack);
  const bringForward = useEditorStore((s) => s.bringForward);
  const sendBackward = useEditorStore((s) => s.sendBackward);

  if (ids.length !== 1) {
    return (
      <Field label="Layer order">
        <div className="grid grid-cols-2 gap-2">
          <Button variant="outline" size="sm" onClick={() => bringToFront(ids)}>
            <ChevronsUp /> To front
          </Button>
          <Button variant="outline" size="sm" onClick={() => sendToBack(ids)}>
            <ChevronsDown /> To back
          </Button>
        </div>
      </Field>
    );
  }

  const id = ids[0]!;
  return (
    <Field label="Layer order">
      <div className="grid grid-cols-2 gap-2">
        <Button variant="outline" size="sm" onClick={() => bringForward(id)}>
          <ArrowUp /> Forward
        </Button>
        <Button variant="outline" size="sm" onClick={() => sendBackward(id)}>
          <ArrowDown /> Backward
        </Button>
        <Button variant="outline" size="sm" onClick={() => bringToFront([id])}>
          <ChevronsUp /> To front
        </Button>
        <Button variant="outline" size="sm" onClick={() => sendToBack([id])}>
          <ChevronsDown /> To back
        </Button>
      </div>
    </Field>
  );
}

/** Shared tail for every single-element inspector: layer order + delete. */
function ElementFooter({ id }: { id: string }) {
  return (
    <>
      <Separator />
      <ZOrderControls ids={[id]} />
      <DeleteElementButton id={id} />
    </>
  );
}

/* ---------- Multi-selection ---------- */

function MultiSelectInspector({ ids }: { ids: string[] }) {
  const removeElements = useEditorStore((s) => s.removeElements);
  const clear = useUiStore((s) => s.clear);

  return (
    <>
      <p className="text-sm text-muted-foreground">
        {ids.length} elements selected — drag any of them to move the whole group.
      </p>
      <ZOrderControls ids={ids} />
      <Separator />
      <Button
        variant="destructive"
        size="sm"
        onClick={() => {
          removeElements(ids);
          clear();
        }}
      >
        <Trash2 /> Delete {ids.length} elements
      </Button>
    </>
  );
}


/* ---------- Canvas (nothing selected) ---------- */

function CanvasInspector() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const setCanvas = useEditorStore((s) => s.setCanvas);
  const setBackground = useEditorStore((s) => s.setBackground);
  const applyBackgroundToAllSlides = useEditorStore((s) => s.applyBackgroundToAllSlides);
  const setNotes = useEditorStore((s) => s.setNotes);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const bg = slide.background;

  const activePreset =
    CANVAS_PRESETS.find((p) => p.width === doc.canvas.width && p.height === doc.canvas.height)?.id ??
    "custom";

  return (
    <>
      <Field label="Canvas size">
        <select
          className={selectClass}
          aria-label="Canvas size preset"
          value={activePreset}
          onChange={(e) => {
            const preset = CANVAS_PRESETS.find((p) => p.id === e.target.value);
            if (preset) setCanvas({ width: preset.width, height: preset.height });
          }}
        >
          <option value="custom" disabled={activePreset !== "custom"}>
            Custom — {doc.canvas.width}×{doc.canvas.height}
          </option>
          {CANVAS_PRESETS.map((p) => (
            <option key={p.id} value={p.id}>
              {p.label} — {p.width}×{p.height}
            </option>
          ))}
        </select>
        <div className="flex items-center gap-2">
          <Input
            type="number"
            aria-label="Canvas width"
            value={doc.canvas.width}
            onChange={(e) => setCanvas({ width: Math.max(200, Number(e.target.value) || 0) })}
          />
          <span className="text-muted-foreground">×</span>
          <Input
            type="number"
            aria-label="Canvas height"
            value={doc.canvas.height}
            onChange={(e) => setCanvas({ height: Math.max(200, Number(e.target.value) || 0) })}
          />
        </div>
      </Field>

      <div className="flex flex-col gap-2">
        <div className="flex items-center justify-between">
          <Label className="text-xs text-muted-foreground">Background — this slide</Label>
          {doc.slides.length > 1 && (
            <button
              type="button"
              onClick={applyBackgroundToAllSlides}
              className="text-[11px] font-medium text-muted-foreground underline-offset-2 hover:text-foreground hover:underline"
            >
              Apply to all slides
            </button>
          )}
        </div>
        <div className="grid grid-cols-4 gap-2">
          {BACKGROUND_PRESETS.map((p) => {
            const active =
              bg.type === p.value.type &&
              (p.value.type === "solid"
                ? bg.color === p.value.color
                : p.value.type === "gradient"
                  ? bg.from === p.value.from
                  : p.value.type === "mesh"
                    ? bg.meshId === p.value.meshId
                    : true);
            return (
              <button
                key={p.id}
                type="button"
                title={p.label}
                aria-label={`Background: ${p.label}`}
                onClick={() => setBackground({ imageUrl: undefined, ...p.value })}
                className={cn(
                  "checkerboard h-9 rounded-md border transition-all",
                  active ? "border-ring ring-2 ring-ring/50" : "border-border hover:border-ring/50",
                )}
              >
                <span
                  className="block size-full rounded-[5px]"
                  style={{ background: swatchBackground(p.value) }}
                />
              </button>
            );
          })}
          {/* Plugin-contributed backgrounds not already covered by a built-in preset above. */}
          {backgroundRegistry
            .list()
            .filter((b) => !BACKGROUND_PRESETS.some((p) => p.id === b.id))
            .map((b) => {
              const value = { type: b.type, color: b.color, from: b.from ?? b.color, to: b.to ?? b.color };
              const active =
                bg.type === b.type &&
                (b.type === "solid" ? bg.color === b.color : bg.from === b.from);
              return (
                <button
                  key={b.id}
                  type="button"
                  title={`${b.label} (plugin)`}
                  aria-label={`Background: ${b.label} (plugin)`}
                  onClick={() =>
                    setBackground({ imageUrl: undefined, ...value, angle: b.angle ?? 135 })
                  }
                  className={cn(
                    "checkerboard h-9 rounded-md border transition-all",
                    active ? "border-ring ring-2 ring-ring/50" : "border-border hover:border-ring/50",
                  )}
                >
                  <span
                    className="block size-full rounded-[5px]"
                    style={{ background: swatchBackground(value) }}
                  />
                </button>
              );
            })}
        </div>
      </div>

      {bg.type === "gradient" && (
        <>
          <Field label="Custom colors">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-muted-foreground">Start</span>
                <ColorSwatchPicker aria-label="Gradient start color" value={bg.from} onChange={(v) => setBackground({ from: v })} />
              </div>
              <div className="flex flex-col gap-1.5">
                <span className="text-[11px] text-muted-foreground">End</span>
                <ColorSwatchPicker aria-label="Gradient end color" value={bg.to} onChange={(v) => setBackground({ to: v })} />
              </div>
            </div>
          </Field>
          <Field label={`Angle — ${bg.angle}°`}>
            <Slider
              value={[bg.angle]}
              onValueChange={([v]) => setBackground({ angle: v ?? 135 })}
              min={0}
              max={360}
              step={5}
            />
          </Field>
        </>
      )}

      {bg.type === "solid" && (
        <Field label="Custom color">
          <ColorSwatchPicker aria-label="Background color" value={bg.color} onChange={(v) => setBackground({ color: v })} />
        </Field>
      )}

      <Field label="Image background">
        <label className="flex h-9 cursor-pointer items-center justify-center rounded-md border border-dashed border-input text-xs text-muted-foreground transition-colors hover:border-ring/60 hover:text-foreground">
          Upload image…
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (!file) return;
              if (file.size > MAX_IMAGE_BYTES) {
                window.alert("Image is larger than 4 MB — please pick a smaller one.");
                return;
              }
              const reader = new FileReader();
              reader.onload = () => setBackground({ type: "image", imageUrl: String(reader.result) });
              reader.readAsDataURL(file);
            }}
          />
        </label>
      </Field>

      <div className="flex items-center justify-between">
        <Label htmlFor="noise" className="text-xs text-muted-foreground">
          Film grain
        </Label>
        <Switch
          id="noise"
          checked={bg.noise ?? false}
          onCheckedChange={(noise) => setBackground({ noise })}
        />
      </div>

      <div className="flex items-center justify-between">
        <Label htmlFor="watermark" className="text-xs text-muted-foreground">
          Watermark
        </Label>
        <Switch
          id="watermark"
          checked={doc.canvas.watermark}
          onCheckedChange={(watermark) => setCanvas({ watermark })}
        />
      </div>

      <Separator />

      <Field label="Speaker notes (this slide)">
        <Textarea
          value={slide.notes}
          onChange={(e) => setNotes(slide.id, e.target.value)}
          placeholder="Notes only you see while presenting…"
          rows={4}
        />
      </Field>
    </>
  );
}

/* ---------- Element inspectors ---------- */

function CodeInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateCodeSnippet = useEditorStore((s) => s.updateCodeSnippet);
  const setCodeTitle = useEditorStore((s) => s.setCodeTitle);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "code") return null;
  const sn = el.snippet;

  return (
    <>
      <Field label="Title — extension picks the language">
        <Input value={sn.title} onChange={(e) => setCodeTitle(id, e.target.value)} />
      </Field>

      <Field label="Language">
        <select
          className={selectClass}
          value={sn.language}
          onChange={(e) => updateCodeSnippet(id, { language: e.target.value })}
        >
          {LANGUAGES.map((l) => (
            <option key={l.id} value={l.id}>
              {l.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Theme">
        <select
          className={selectClass}
          value={sn.themeId}
          onChange={(e) => updateCodeSnippet(id, { themeId: e.target.value })}
        >
          {themeRegistry.list().map((t) => (
            <option key={t.id} value={t.id}>
              {t.label}
            </option>
          ))}
        </select>
      </Field>

      <Field label="Frame">
        <Tabs value={sn.chrome} onValueChange={(v) => updateCodeSnippet(id, { chrome: v as ChromeStyle })}>
          <TabsList className="w-full">
            {(["window", "terminal", "editor", "none"] as const).map((c) => (
              <TabsTrigger key={c} value={c} className="flex-1 text-xs capitalize">
                {c === "terminal" ? "Term" : c}
              </TabsTrigger>
            ))}
          </TabsList>
        </Tabs>
      </Field>

      {(
        [
          ["Font size", "fontSize", 10, 28, 1],
          ["Corner radius", "radius", 0, 48, 2],
          ["Shadow", "shadow", 0, 100, 5],
        ] as const
      ).map(([label, key, min, max, step]) => (
        <Field key={key} label={`${label} — ${sn[key]}`}>
          <Slider
            value={[sn[key]]}
            onValueChange={([v]) => updateCodeSnippet(id, { [key]: v })}
            min={min}
            max={max}
            step={step}
          />
        </Field>
      ))}

      {(
        [
          ["Line numbers", "lineNumbers"],
          ["Font ligatures", "ligatures"],
        ] as const
      ).map(([label, key]) => (
        <div key={key} className="flex items-center justify-between">
          <Label htmlFor={key} className="text-xs text-muted-foreground">
            {label}
          </Label>
          <Switch
            id={key}
            checked={sn[key]}
            onCheckedChange={(checked) => updateCodeSnippet(id, { [key]: checked })}
          />
        </div>
      ))}

      <ElementFooter id={id} />
    </>
  );
}

function TextInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "text") return null;

  return (
    <>
      <Field label="Text">
        <Textarea value={el.text} onChange={(e) => updateElement(id, { text: e.target.value })} rows={3} />
      </Field>
      <Field label={`Font size — ${el.fontSize}px`}>
        <Slider
          value={[el.fontSize]}
          onValueChange={([v]) => updateElement(id, { fontSize: v ?? 28 })}
          min={12}
          max={96}
          step={2}
        />
      </Field>
      <Field label="Color">
        <ColorSwatchPicker aria-label="Text color" value={el.color} onChange={(v) => updateElement(id, { color: v })} />
      </Field>
      <div className="flex items-center justify-between">
        <Label htmlFor="bold" className="text-xs text-muted-foreground">
          Bold
        </Label>
        <Switch id="bold" checked={el.bold} onCheckedChange={(bold) => updateElement(id, { bold })} />
      </div>
      <ElementFooter id={id} />
    </>
  );
}

function ImageInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "image") return null;

  return (
    <>
      <Field label={`Width — ${el.width}px`}>
        <Slider
          value={[el.width]}
          onValueChange={([v]) => updateElement(id, { width: v ?? 240 })}
          min={40}
          max={800}
          step={10}
        />
      </Field>
      <Field label={`Corner radius — ${el.radius}px`}>
        <Slider
          value={[el.radius]}
          onValueChange={([v]) => updateElement(id, { radius: v ?? 8 })}
          min={0}
          max={48}
          step={2}
        />
      </Field>
      <ElementFooter id={id} />
    </>
  );
}

const MARKER_OPTIONS: { value: NonNullable<ArrowElement["endMarker"]>; label: string }[] = [
  { value: "none", label: "None" },
  { value: "arrow", label: "Arrow" },
  { value: "dot", label: "Dot" },
  { value: "square", label: "Square" },
];

function ArrowInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "arrow") return null;

  return (
    <>
      <Field label="Color">
        <ColorSwatchPicker aria-label="Arrow color" value={el.color} onChange={(v) => updateElement(id, { color: v })} />
      </Field>
      <Field label={`Thickness — ${el.thickness}px`}>
        <Slider
          value={[el.thickness]}
          onValueChange={([v]) => updateElement(id, { thickness: v ?? 3 })}
          min={1}
          max={12}
          step={1}
        />
      </Field>
      <Field label={`Direction — ${el.dx}, ${el.dy}`}>
        <div className="flex items-center gap-2">
          <Slider
            value={[el.dx]}
            onValueChange={([v]) => updateElement(id, { dx: v ?? 100 })}
            min={-400}
            max={400}
            step={10}
            aria-label="Arrow horizontal length"
          />
          <Slider
            value={[el.dy]}
            onValueChange={([v]) => updateElement(id, { dy: v ?? 0 })}
            min={-400}
            max={400}
            step={10}
            aria-label="Arrow vertical length"
          />
        </div>
      </Field>
      <Field label="Style">
        <Tabs
          value={el.curve ?? "straight"}
          onValueChange={(v) => {
            const curve = v as NonNullable<ArrowElement["curve"]>;
            // Toggling on via this button (rather than dragging a handle on
            // canvas) has no drag position to derive a bend from — fall back
            // to a gentle symmetric arc so the line visibly changes shape
            // instead of silently gaining an all-zero, invisible curve.
            updateElement(
              id,
              curve === "curved" && !el.c1 && !el.c2
                ? { curve, ...defaultBentHandles(el.dx, el.dy) }
                : { curve },
            );
          }}
        >
          <TabsList className="w-full">
            <TabsTrigger value="straight" className="flex-1 text-xs">
              Straight
            </TabsTrigger>
            <TabsTrigger value="curved" className="flex-1 text-xs">
              Curved
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>
      <Field label="Stroke style">
        <Tabs
          value={el.dash ?? "solid"}
          onValueChange={(v) => updateElement(id, { dash: v as NonNullable<ArrowElement["dash"]> })}
        >
          <TabsList className="w-full">
            <TabsTrigger value="solid" className="flex-1 text-xs">
              Solid
            </TabsTrigger>
            <TabsTrigger value="dashed" className="flex-1 text-xs">
              Dashed
            </TabsTrigger>
            <TabsTrigger value="dotted" className="flex-1 text-xs">
              Dotted
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>
      <Field label="Start marker">
        <select
          className={selectClass}
          value={el.startMarker ?? "none"}
          onChange={(e) => updateElement(id, { startMarker: e.target.value as NonNullable<ArrowElement["startMarker"]> })}
        >
          {MARKER_OPTIONS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </Field>
      <Field label="End marker">
        <select
          className={selectClass}
          value={el.endMarker ?? "arrow"}
          onChange={(e) => updateElement(id, { endMarker: e.target.value as NonNullable<ArrowElement["endMarker"]> })}
        >
          {MARKER_OPTIONS.map((m) => (
            <option key={m.value} value={m.value}>
              {m.label}
            </option>
          ))}
        </select>
      </Field>
      <ElementFooter id={id} />
    </>
  );
}

function ShapeInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "shape") return null;

  return (
    <>
      <Field label="Kind">
        <Tabs value={el.kind} onValueChange={(v) => updateElement(id, { kind: v as typeof el.kind })}>
          <TabsList className="w-full">
            <TabsTrigger value="rectangle" className="flex-1 text-xs">
              Rectangle
            </TabsTrigger>
            <TabsTrigger value="ellipse" className="flex-1 text-xs">
              Ellipse
            </TabsTrigger>
            <TabsTrigger value="line" className="flex-1 text-xs">
              Line
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>

      <Field label={`Width — ${el.width}px`}>
        <Slider
          value={[el.width]}
          onValueChange={([v]) => updateElement(id, { width: v ?? 200 })}
          min={20}
          max={800}
          step={10}
        />
      </Field>

      {el.kind !== "line" && (
        <Field label={`Height — ${el.height}px`}>
          <Slider
            value={[el.height]}
            onValueChange={([v]) => updateElement(id, { height: v ?? 120 })}
            min={20}
            max={800}
            step={10}
          />
        </Field>
      )}

      <Field label={el.kind === "line" ? "Color" : "Fill"}>
        <ColorSwatchPicker aria-label="Shape fill color" value={el.fill} onChange={(v) => updateElement(id, { fill: v })} />
      </Field>

      {el.kind === "line" ? (
        <Field label={`Thickness — ${el.strokeWidth}px`}>
          <Slider
            value={[el.strokeWidth]}
            onValueChange={([v]) => updateElement(id, { strokeWidth: v ?? 4 })}
            min={1}
            max={24}
            step={1}
          />
        </Field>
      ) : (
        <>
          <Field label="Stroke">
            <ColorSwatchPicker
              aria-label="Shape stroke color"
              value={el.stroke === "#00000000" ? "#000000" : el.stroke}
              onChange={(v) => updateElement(id, { stroke: v })}
            />
          </Field>
          <Field label={`Stroke width — ${el.strokeWidth}px`}>
            <Slider
              value={[el.strokeWidth]}
              onValueChange={([v]) => updateElement(id, { strokeWidth: v ?? 0 })}
              min={0}
              max={20}
              step={1}
            />
          </Field>
          {el.kind === "rectangle" && (
            <Field label={`Corner radius — ${el.radius}px`}>
              <Slider
                value={[el.radius]}
                onValueChange={([v]) => updateElement(id, { radius: v ?? 8 })}
                min={0}
                max={80}
                step={2}
              />
            </Field>
          )}
        </>
      )}

      <ElementFooter id={id} />
    </>
  );
}

function MermaidInspector({ id }: { id: string }) {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const updateElement = useEditorStore((s) => s.updateElement);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const el = slide.elements.find((e) => e.id === id);
  if (!el || el.type !== "mermaid") return null;

  return (
    <>
      <Field label="Diagram source — Mermaid syntax">
        <Textarea
          value={el.code}
          onChange={(e) => updateElement(id, { code: e.target.value })}
          rows={10}
          spellCheck={false}
          className="font-mono text-xs"
        />
      </Field>

      <Field label="Panel">
        <Tabs value={el.theme} onValueChange={(v) => updateElement(id, { theme: v as typeof el.theme })}>
          <TabsList className="w-full">
            <TabsTrigger value="default" className="flex-1 text-xs">
              Light
            </TabsTrigger>
            <TabsTrigger value="dark" className="flex-1 text-xs">
              Dark
            </TabsTrigger>
          </TabsList>
        </Tabs>
      </Field>

      <Field label={`Width — ${el.width}px`}>
        <Slider
          value={[el.width]}
          onValueChange={([v]) => updateElement(id, { width: v ?? 360 })}
          min={160}
          max={800}
          step={10}
        />
      </Field>

      <ElementFooter id={id} />
    </>
  );
}

/* ---------- Root ---------- */

/** Contextual inspector: canvas settings, or the selected element's controls. */
export function Inspector() {
  const doc = useEditorStore((s) => s.doc);
  const activeSlideId = useEditorStore((s) => s.activeSlideId);
  const selectedIds = useUiStore((s) => s.selectedIds);
  const slide = selectActiveSlide({ doc, activeSlideId });
  const selected = selectedIds.length === 1 ? slide.elements.find((e) => e.id === selectedIds[0]) : undefined;
  const multi = selectedIds.length > 1;

  const label = multi ? `${selectedIds.length} selected` : selected ? `${selected.type} element` : "Canvas";

  return (
    // The scrollable content is `absolute inset-0` inside a `relative`
    // aside, not `flex-1 min-h-0 overflow-y-auto`. That flex-based nesting
    // looks correct and matches the standard pattern, but reliably leaked
    // ~280px of a tall panel's height (e.g. the ~30-swatch background
    // gradient list) into *document*-level scroll in testing — the aside
    // clipped visually, yet the page below the app shell still scrolled
    // into blank space. Taking the scrollable panel out of flow with
    // `absolute inset-0` sidesteps whatever flex intrinsic-sizing quirk
    // caused that leak, confirmed fixed live before and after.
    <aside className="relative w-72 shrink-0 border-l border-border bg-surface">
      <div className="absolute inset-0 flex flex-col gap-5 overflow-y-auto p-4">
        <p className="font-mono text-xs font-medium uppercase tracking-widest text-muted-foreground">{label}</p>
        {multi && <MultiSelectInspector ids={selectedIds} />}
        {!multi && !selected && <CanvasInspector />}
        {!multi && selected?.type === "code" && <CodeInspector id={selected.id} />}
        {!multi && selected?.type === "text" && <TextInspector id={selected.id} />}
        {!multi && selected?.type === "image" && <ImageInspector id={selected.id} />}
        {!multi && selected?.type === "arrow" && <ArrowInspector id={selected.id} />}
        {!multi && selected?.type === "shape" && <ShapeInspector id={selected.id} />}
        {!multi && selected?.type === "mermaid" && <MermaidInspector id={selected.id} />}
      </div>
    </aside>
  );
}
