"use client";

import * as React from "react";

import { cn } from "../lib/cn";
import { clamp, hexToRgb, hsvToRgb, normalizeHex, rgbToHex, rgbToHsv, type HSV, type RGB } from "../lib/color";

export interface ColorSwatch {
  value: string;
  label: string;
}

// The EyeDropper API isn't in TS's DOM lib yet — declare the minimal shape we use.
interface EyeDropperResult {
  sRGBHex: string;
}
interface EyeDropperConstructor {
  new (): { open: () => Promise<EyeDropperResult> };
}
declare global {
  interface Window {
    EyeDropper?: EyeDropperConstructor;
  }
}

const HUE_GRADIENT =
  "linear-gradient(to right, #ff0000, #ffff00, #00ff00, #00ffff, #0000ff, #ff00ff, #ff0000)";

function svFromPointer(e: React.PointerEvent<HTMLDivElement>): { s: number; v: number } {
  const rect = e.currentTarget.getBoundingClientRect();
  const s = rect.width === 0 ? 0 : clamp((e.clientX - rect.left) / rect.width, 0, 1);
  const v = rect.height === 0 ? 0 : clamp(1 - (e.clientY - rect.top) / rect.height, 0, 1);
  return { s, v };
}

function hueFromPointer(e: React.PointerEvent<HTMLDivElement>): number {
  const rect = e.currentTarget.getBoundingClientRect();
  return rect.width === 0 ? 0 : clamp(((e.clientX - rect.left) / rect.width) * 360, 0, 360);
}

const RGB_CHANNELS = ["r", "g", "b"] as const;

/**
 * A from-scratch saturation/brightness square + hue slider + RGB/hex fields —
 * replaces the OS-native `<input type="color">` popover, which looks jarring
 * next to the rest of the app's design system and can't be restyled at all.
 */
function CustomColorPanel({ value, onChange }: { value: string; onChange: (hex: string) => void }) {
  const lastEmitted = React.useRef<string | null>(null);
  const [hsv, setHsv] = React.useState<HSV>(() => rgbToHsv(hexToRgb(value) ?? { r: 245, g: 158, b: 11 }));

  React.useEffect(() => {
    const norm = normalizeHex(value);
    if (norm && norm === lastEmitted.current) return; // our own echo — don't clobber in-flight hue/saturation
    const rgb = hexToRgb(value);
    if (rgb) setHsv(rgbToHsv(rgb));
  }, [value]);

  const commit = (next: HSV) => {
    setHsv(next);
    const hex = rgbToHex(hsvToRgb(next));
    lastEmitted.current = hex;
    onChange(hex);
  };

  const rgb = hsvToRgb(hsv);
  const hex = rgbToHex(rgb);
  const hueColor = `hsl(${hsv.h}, 100%, 50%)`;

  // Detected post-mount, not during render: `window.EyeDropper` differs between
  // server-render (no `window`) and the client, so branching on it synchronously
  // during render causes a hydration mismatch. Starting `false` on both sides
  // keeps the first client render identical to the server's.
  const [supportsEyeDropper, setSupportsEyeDropper] = React.useState(false);
  React.useEffect(() => {
    setSupportsEyeDropper(!!window.EyeDropper);
  }, []);

  const pickWithEyeDropper = async () => {
    if (!window.EyeDropper) return;
    try {
      const result = await new window.EyeDropper().open();
      const picked = hexToRgb(result.sRGBHex);
      if (picked) commit(rgbToHsv(picked));
    } catch {
      // User cancelled the pick — nothing to do.
    }
  };

  return (
    <div className="flex flex-col gap-2.5 rounded-md border border-border bg-secondary/20 p-2.5">
      <div
        role="slider"
        tabIndex={0}
        aria-label="Saturation and brightness"
        aria-valuetext={`saturation ${Math.round(hsv.s * 100)}%, brightness ${Math.round(hsv.v * 100)}%`}
        className="relative h-28 w-full touch-none rounded-md"
        style={{
          backgroundColor: hueColor,
          backgroundImage:
            "linear-gradient(to top, #000, rgba(0,0,0,0)), linear-gradient(to right, #fff, rgba(255,255,255,0))",
        }}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          commit({ ...hsv, ...svFromPointer(e) });
        }}
        onPointerMove={(e) => {
          if (e.buttons !== 1) return;
          commit({ ...hsv, ...svFromPointer(e) });
        }}
      >
        <div
          aria-hidden
          className="absolute size-3.5 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
          style={{ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%`, backgroundColor: hex }}
        />
      </div>

      <div className="flex items-center gap-2">
        {supportsEyeDropper && (
          <button
            type="button"
            aria-label="Pick color from screen"
            onClick={pickWithEyeDropper}
            className="flex size-7 shrink-0 items-center justify-center rounded-md border border-input text-muted-foreground transition-colors hover:text-foreground"
          >
            <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth={2}>
              <path
                d="m2 22 1-4 9.5-9.5 3 3L6 21l-4 1Z M17.5 3.5a2.12 2.12 0 0 1 3 3L18 9l-3-3 2.5-2.5Z"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </button>
        )}
        <span
          aria-hidden
          className="size-7 shrink-0 rounded-full border border-black/10 dark:border-white/10"
          style={{ backgroundColor: hex }}
        />
        <div
          role="slider"
          tabIndex={0}
          aria-label="Hue"
          aria-valuemin={0}
          aria-valuemax={360}
          aria-valuenow={Math.round(hsv.h)}
          className="relative h-3 flex-1 touch-none rounded-full"
          style={{ background: HUE_GRADIENT }}
          onPointerDown={(e) => {
            e.currentTarget.setPointerCapture(e.pointerId);
            commit({ ...hsv, h: hueFromPointer(e) });
          }}
          onPointerMove={(e) => {
            if (e.buttons !== 1) return;
            commit({ ...hsv, h: hueFromPointer(e) });
          }}
        >
          <div
            aria-hidden
            className="absolute top-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow-md"
            style={{ left: `${(hsv.h / 360) * 100}%`, backgroundColor: hueColor }}
          />
        </div>
      </div>

      <div className="grid grid-cols-3 gap-1.5">
        {RGB_CHANNELS.map((ch) => (
          <label key={ch} className="flex flex-col items-center gap-1">
            <input
              type="number"
              min={0}
              max={255}
              aria-label={ch.toUpperCase()}
              value={Math.round(rgb[ch])}
              onChange={(e) => {
                const patch: RGB = { ...rgb, [ch]: clamp(Number(e.target.value) || 0, 0, 255) };
                commit(rgbToHsv(patch));
              }}
              className="h-8 w-full rounded-md border border-input bg-transparent px-1 text-center text-xs [appearance:textfield] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
            />
            <span className="text-[10px] uppercase text-muted-foreground">{ch}</span>
          </label>
        ))}
      </div>

      <input
        type="text"
        aria-label="Hex color"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        spellCheck={false}
        placeholder="#RRGGBB"
        className="h-8 w-full rounded-md border border-input bg-transparent px-2 font-mono text-xs focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      />
    </div>
  );
}

/** Soft pastels paired with punchier Y2K/Gen Z accent shades — replaces the plain native color bar everywhere in the app. */
export const PASTEL_GENZ_PALETTE: ColorSwatch[] = [
  // Pastels
  { value: "#FFD6E8", label: "Cotton Candy" },
  { value: "#FFF3B0", label: "Butter" },
  { value: "#C1FBA4", label: "Matcha Cream" },
  { value: "#B5EAD7", label: "Mint Milk" },
  { value: "#C7CEEA", label: "Periwinkle Haze" },
  { value: "#FFDAC1", label: "Peach Fuzz" },
  { value: "#E2F0CB", label: "Sage Latte" },
  { value: "#FFB7B2", label: "Coral Cloud" },
  { value: "#D5AAFF", label: "Lilac Soda" },
  { value: "#AEE1E1", label: "Baby Teal" },
  { value: "#F6DFEB", label: "Blush Powder" },
  { value: "#FDE2CE", label: "Cream Soda" },
  // Gen Z / Y2K vibrant pops
  { value: "#FF6EC7", label: "Hyperpink" },
  { value: "#7C3AED", label: "Blurple" },
  { value: "#00E5FF", label: "Cyber Cyan" },
  { value: "#FFEA00", label: "Electric Lemon" },
  { value: "#39FF14", label: "Neon Lime" },
  { value: "#FF5F1F", label: "Lava Pop" },
  { value: "#A78BFA", label: "Violet Static" },
  { value: "#FF2E88", label: "Magenta Rush" },
  { value: "#00FFAB", label: "Mint Neon" },
  { value: "#FF2E63", label: "Crimson Pop" },
  { value: "#3EC1FF", label: "Sky Bolt" },
  { value: "#FFB100", label: "Amber Rave" },
  // Neutrals for balance
  { value: "#FFFFFF", label: "Cloud White" },
  { value: "#111827", label: "Ink Black" },
  { value: "#9CA3AF", label: "Fog Gray" },
];

export interface ColorSwatchPickerProps {
  value: string;
  onChange: (hex: string) => void;
  swatches?: ColorSwatch[];
  className?: string;
  /** Accessible label for the whole picker (announced once, not per-swatch). */
  "aria-label"?: string;
}

/**
 * A grid of tappable color blocks in place of the raw OS color-picker bar.
 * Opens a fully custom saturation/hue/RGB panel (see `CustomColorPanel`) —
 * not the native `<input type="color">` popover — whenever the current value
 * isn't one of the curated presets, so no flexibility is lost, just styled
 * to match the rest of the app.
 */
export function ColorSwatchPicker({
  value,
  onChange,
  swatches = PASTEL_GENZ_PALETTE,
  className,
  "aria-label": ariaLabel,
}: ColorSwatchPickerProps) {
  const normalized = value.trim().toLowerCase();
  const isPreset = swatches.some((s) => s.value.toLowerCase() === normalized);
  // Collapsed by default even when the current value isn't a curated preset
  // (e.g. a shape's default fill, or any previously-picked custom color) —
  // auto-expanding the full saturation/hue/RGB panel every time an element
  // is selected filled the narrow inspector sidebar and pushed the rest of
  // its controls out of view. The "+" tile still swatches to the current
  // custom color so it's clear one is set; click it to edit.
  const [customOpen, setCustomOpen] = React.useState(false);

  return (
    <div className={cn("flex flex-col gap-2", className)} role="group" aria-label={ariaLabel}>
      <div className="grid grid-cols-7 gap-1.5">
        {swatches.map((s) => (
          <button
            key={s.value}
            type="button"
            title={s.label}
            aria-label={`Color: ${s.label}`}
            aria-pressed={normalized === s.value.toLowerCase()}
            onClick={() => {
              onChange(s.value);
              setCustomOpen(false);
            }}
            className={cn(
              "aspect-square rounded-md border transition-transform hover:scale-110",
              normalized === s.value.toLowerCase()
                ? "border-ring ring-2 ring-ring/60"
                : "border-black/10 dark:border-white/10",
            )}
            style={{ backgroundColor: s.value }}
          />
        ))}
        <button
          type="button"
          title="Custom color"
          aria-label="Custom color"
          aria-pressed={customOpen}
          onClick={() => setCustomOpen((v) => !v)}
          className={cn(
            "flex aspect-square items-center justify-center rounded-md border text-[11px] font-medium leading-none",
            customOpen ? "border-ring ring-2 ring-ring/60" : "border-dashed border-border text-muted-foreground",
          )}
          style={!isPreset ? { backgroundColor: value } : undefined}
        >
          {isPreset && "+"}
        </button>
      </div>

      {customOpen && <CustomColorPanel value={value} onChange={onChange} />}
    </div>
  );
}
