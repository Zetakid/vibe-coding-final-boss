"use client";

import { useState } from "react";
import { CaretDown, Minus, Plus } from "@phosphor-icons/react";
import { SWATCHES } from "./presets";

export function Swatches({ value, onPick, colors = SWATCHES }: { value: string; onPick: (c: string) => void; colors?: string[] }) {
  return (
    <div className="sws">
      {colors.map((c) => (
        <button
          key={c}
          type="button"
          aria-label={`Colour ${c}`}
          className={c.toLowerCase() === value.toLowerCase() ? "on" : ""}
          style={{ background: c }}
          onClick={() => onPick(c)}
        />
      ))}
      <label className="sw-custom" title="Custom colour">
        <input type="color" value={/^#[0-9a-f]{6}$/i.test(value) ? value : "#ffffff"} onChange={(e) => onPick(e.target.value)} />
      </label>
    </div>
  );
}

export function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="row">
      <span>{label}</span>
      {children}
    </div>
  );
}

export function Slider({ value, min, max, step = 1, onChange, label }: { value: number; min: number; max: number; step?: number; onChange: (n: number) => void; label: string }) {
  return (
    <input className="rng" type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
  );
}

export function Stepper({ value, step, min, max, onChange, label }: { value: number; step: number; min: number; max: number; onChange: (n: number) => void; label: string }) {
  const set = (n: number) => onChange(Math.min(max, Math.max(min, Math.round(n))));
  return (
    <div className="stepper">
      <button type="button" aria-label={`${label} down`} onClick={() => set(value - step)}><Minus weight="bold" size={14} /></button>
      <input aria-label={label} type="number" value={value} onChange={(e) => set(Number(e.target.value) || min)} />
      <button type="button" aria-label={`${label} up`} onClick={() => set(value + step)}><Plus weight="bold" size={14} /></button>
    </div>
  );
}

// A card whose body can be folded away. `defaultOpen` is the suggestion; once the user toggles it, their choice sticks.
export function Collapsible({ title, hint, dataP, defaultOpen, open: controlled, onToggle, children }: { title: string; hint?: string; dataP: string; defaultOpen: boolean; open?: boolean; onToggle?: (next: boolean) => void; children: React.ReactNode }) {
  const [userOpen, setUserOpen] = useState<boolean | null>(null);
  const open = controlled ?? userOpen ?? defaultOpen;
  return (
    <div className="card" data-p={dataP}>
      <button className="card-head" aria-expanded={open} onClick={() => (onToggle ? onToggle(!open) : setUserOpen(!open))}>
        <span className="card-title">{title}</span>
        {hint && <span className="card-hint">{hint}</span>}
        <CaretDown weight="bold" size={14} className={open ? "caret open" : "caret"} />
      </button>
      {open && <div className="card-body">{children}</div>}
    </div>
  );
}
