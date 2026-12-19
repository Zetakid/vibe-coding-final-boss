"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight } from "@phosphor-icons/react";
import { FONTS, FONT_GROUPS, hasArabic, type FontGroup } from "./presets";
import type { TextLayer } from "./types";

type Patch = Record<string, unknown>;

// One row of group pills and one swipeable strip of fonts, each shown in its own face.
export default function FontPicker({ layer, onChange }: { layer: TextLayer; onChange: (patch: Patch) => void }) {
  const current = FONTS.find((f) => f.family === layer.fontFamily);
  const arabicText = hasArabic(layer.text);
  const [picked, setPicked] = useState<FontGroup | null>(null);
  const group: FontGroup = picked ?? (arabicText ? "arabic" : (current?.group ?? "impact"));
  const list = FONTS.filter((f) => f.group === group);
  const needsArabicFont = arabicText && current?.group !== "arabic";
  const strip = useRef<HTMLDivElement>(null);

  // Keep the selected font centred in the strip.
  useEffect(() => {
    const el = strip.current;
    const on = el?.querySelector<HTMLElement>('[aria-selected="true"]');
    if (el && on) el.scrollLeft = on.offsetLeft - el.clientWidth / 2 + on.clientWidth / 2;
  }, [group, layer.fontFamily]);

  return (
    <div className="fontpick">
      <div className="fp-tabs" role="tablist" aria-label="Font style">
        {FONT_GROUPS.map((g) => (
          <button key={g.id} role="tab" aria-selected={group === g.id} onClick={() => setPicked(g.id)}>
            {g.label}
          </button>
        ))}
      </div>

      {needsArabicFont && group !== "arabic" && (
        <button className="fp-hint" onClick={() => setPicked("arabic")}>
          Arabic text? Try an Arabic font <ArrowRight weight="bold" size={14} />
        </button>
      )}

      <div className="fp-strip" ref={strip} role="listbox" aria-label="Fonts">
        {list.map((f) => {
          const on = f.family === layer.fontFamily;
          const arabic = f.group === "arabic";
          return (
            <button
              key={f.family}
              role="option"
              aria-selected={on}
              className="fp-chip"
              title={f.note ? `${f.family} · ${f.note}` : f.family}
              onClick={() => onChange({ fontFamily: f.family, weight: f.weight, italic: false })}
            >
              <span className="fp-main" style={{ fontFamily: `"${f.family}"`, fontWeight: f.weight }} dir={arabic ? "rtl" : undefined}>
                {arabic ? "أبجد" : f.family}
              </span>
              {(f.note || arabic) && <small className="fp-note">{arabic ? f.family : f.note}</small>}
            </button>
          );
        })}
      </div>

      {current?.italic && (
        <button className="chip" style={{ marginTop: 6 }} aria-pressed={layer.italic} onClick={() => onChange({ italic: !layer.italic })}>
          Italic
        </button>
      )}
    </div>
  );
}
