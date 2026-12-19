import { COLORS, TEXT_PRESETS } from "./presets";
import { CANVAS } from "./reels";
import { frameGeometry } from "./frames";
import { newId } from "./layers";
import type { Frame, Op, Project } from "./types";

export type ParseResult =
  | { ok: true; ops: Op[]; message: string; action?: "removeBackground" }
  | { ok: false; message: string };

export const HINT = 'Try “make this bigger”, “orange”, “move up”, “neon”, “center”, “add outline”.';

// Words that pick a photo frame, checked in this order ("original" first so "no frame" wins).
const FRAME_WORDS: [RegExp, Frame | null][] = [
  [/\b(original shape|no frame|no crop|full photo)\b/, null],
  [/\bheart\b/, "heart"],
  [/\bstar\b/, "star"],
  [/\bhexagon\b/, "hexagon"],
  [/\b(circle|circular)\b/, "circle"],
  [/\bsquare\b/, "square"],
  [/\brounded?\b/, "rounded"],
];

const clamp = (n: number, a: number, b: number) => Math.min(b, Math.max(a, n));
const has = (q: string, re: RegExp) => re.test(q);

// A small on-device command parser: short typed commands become editor operations.
export function parsePrompt(raw: string, project: Project, selectedId: string | null): ParseResult {
  const q = raw.trim().toLowerCase();
  if (!q) return { ok: false, message: "Type what to change. " + HINT };

  const selected = project.layers.find((l) => l.id === selectedId);
  const target = selected ?? [...project.layers].reverse().find((l) => l.type === "text");
  const ops: Op[] = [];
  const notes: string[] = [];
  const capped: string[] = []; // things already at the limit of their control

  if (has(q, /\b(remove|cut ?out|erase|delete)\b.*\b(background|bg)\b/) || has(q, /\bcut ?out\b/)) {
    return { ok: true, ops: [], message: "Removing the background…", action: "removeBackground" };
  }

  const wantsBg = has(q, /\b(background|bg)\b/);
  const colorWord = Object.keys(COLORS).find((c) => has(q, new RegExp(`\\b${c}\\b`)));

  if (wantsBg && colorWord) {
    ops.push({ op: "setBackground", bg: { kind: "solid", color: COLORS[colorWord] } });
    notes.push(`background ${colorWord}`);
  }

  if (wantsBg && project.bg.kind === "image") {
    const b = project.bg;
    const dimBy = (d: number) => clamp(Math.round((b.dim + d) * 100) / 100, 0, 0.8);
    if (has(q, /\b(blur|blurry|soften)\b/)) {
      const next = clamp(b.blur + 8, 0, 40);
      if (next === b.blur) capped.push("the background blur is at its maximum");
      else {
        ops.push({ op: "setBackground", bg: { ...b, blur: next } });
        notes.push("background blurred");
      }
    } else if (has(q, /\b(dark|darker|darken|dim)\b/)) {
      if (dimBy(0.2) === b.dim) capped.push("the background is as dark as it goes");
      else {
        ops.push({ op: "setBackground", bg: { ...b, dim: dimBy(0.2) } });
        notes.push("background darker");
      }
    } else if (has(q, /\b(bright|brighter|lighten|lighter)\b/)) {
      if (dimBy(-0.2) === b.dim) capped.push("the background is already at full brightness");
      else {
        ops.push({ op: "setBackground", bg: { ...b, dim: dimBy(-0.2) } });
        notes.push("background lighter");
      }
    }
  }

  if (target) {
    const p: Record<string, unknown> = {};
    const t = target.type === "text" ? target : null;

    // style presets
    if (t) {
      const preset = TEXT_PRESETS.find((pr) => pr.aliases.some((a) => has(q, new RegExp(`\\b${a}\\b`))));
      if (preset) {
        Object.assign(p, preset.patch);
        notes.push(preset.label.toLowerCase() + " style");
      }
    }

    // size
    const factor = has(q, /\b(huge|much bigger|way bigger)\b/)
      ? 1.4
      : has(q, /\b(bigger|larger|increase|grow)\b/)
        ? 1.15
        : has(q, /\b(smaller|shrink|reduce|decrease)\b/)
          ? 0.87
          : null;
    if (factor) {
      if (t) {
        const next = clamp(Math.round(t.fontSize * factor), 24, 420);
        if (next === t.fontSize) capped.push(factor > 1 ? "the text is already as big as it goes" : "the text is already as small as it goes");
        else {
          p.fontSize = next;
          notes.push(factor > 1 ? "bigger" : "smaller");
        }
      } else if (target) {
        const w = Math.round(target.width * factor);
        const h = Math.round(target.height * factor);
        p.width = w;
        p.height = h;
        p.x = Math.round(target.x - (w - target.width) / 2);
        p.y = Math.round(target.y - (h - target.height) / 2);
        notes.push(factor > 1 ? "bigger" : "smaller");
      }
    }

    // colour
    if (colorWord && !wantsBg && target.type !== "image") {
      p.fill = COLORS[colorWord];
      notes.push(colorWord);
    }

    // position
    const dir = /\b(up|down|left|right)\b/.exec(q)?.[1];
    if (dir && has(q, /\b(move|shift|nudge|push|go)\b/)) {
      const dist = has(q, /\b(a lot|far)\b/) ? 220 : 90;
      if (dir === "up") p.y = Math.round((p.y as number | undefined ?? target.y) - dist);
      if (dir === "down") p.y = Math.round((p.y as number | undefined ?? target.y) + dist);
      if (dir === "left") p.x = Math.round((p.x as number | undefined ?? target.x) - dist);
      if (dir === "right") p.x = Math.round((p.x as number | undefined ?? target.x) + dist);
      notes.push(`moved ${dir}`);
    }
    if (has(q, /\b(center|centre|middle)\b/)) {
      const w = (p.width as number | undefined) ?? target.width;
      p.x = Math.round((CANVAS.w - w) / 2);
      notes.push("centered");
    }

    // photo frame
    if (target.type === "image") {
      const hit = FRAME_WORDS.find(([re]) => has(q, re));
      if (hit) {
        Object.assign(p, frameGeometry(target, hit[1]));
        notes.push(hit[1] ? `${hit[1]} frame` : "original shape");
      }
    }

    // effects
    if (has(q, /\b(no|remove|without|hide|clear)\b.*\b(outline|border|stroke)\b/)) {
      if (target.type === "image") p.outline = null;
      else p.strokeWidth = 0;
      notes.push("outline removed");
    } else if (has(q, /\b(outline|stroke|border)\b/)) {
      // Limits match the sliders in the panel (photo 80, text 50, shape 40), so the control and the result agree.
      if (target.type === "image") {
        const cur = target.outline;
        const width = cur ? clamp(cur.width + 10, 8, 80) : 28;
        if (cur && width === cur.width && !colorWord) capped.push("the sticker outline is already at its maximum");
        else {
          p.outline = { color: colorWord ? COLORS[colorWord] : (cur?.color ?? "#FFFFFF"), width };
          notes.push("outline");
        }
      } else {
        const max = target.type === "text" ? 50 : 40;
        const cur = target.strokeWidth;
        const next = cur > 0 ? Math.min(max, cur + 8) : 18;
        if (cur > 0 && next === cur) capped.push("the outline is already at its maximum");
        else {
          p.stroke = cur > 0 ? target.stroke : "#111111";
          p.strokeWidth = next;
          notes.push("outline");
        }
      }
    }
    if (t && has(q, /\bshadow\b/)) {
      p.shadow = { color: "#111111", blur: 0, x: 10, y: 12 };
      notes.push("shadow");
    }
    if (t && has(q, /\b(uppercase|caps|capital)\b/)) {
      p.uppercase = true;
      notes.push("uppercase");
    }
    const say = /(?:change (?:the )?text to|say|write|type|text:)\s+["“']?(.+?)["”']?$/i.exec(raw.trim());
    if (t && say) {
      p.text = say[1];
      notes.push("new text");
    }
    if (has(q, /\bhide\b/)) {
      p.visible = false;
      notes.push("hidden");
    }

    if (Object.keys(p).length) ops.push({ op: "updateLayer", id: target.id, patch: p });
  }

  // structural commands need an explicit selection
  const needsSelection = has(q, /\b(delete|trash|duplicate|copy|front|send to back|behind)\b/) || (has(q, /\bremove\b/) && !wantsBg && !has(q, /\b(outline|border|stroke|shadow)\b/));
  if (needsSelection && !selected) return { ok: false, message: "Select a layer first, then try again." };
  if (selected) {
    if (has(q, /\b(delete|trash)\b/) || (has(q, /\bremove\b/) && !wantsBg && !has(q, /\b(outline|border|stroke|shadow)\b/))) {
      ops.push({ op: "removeLayer", id: selected.id });
      notes.push("deleted");
    } else if (has(q, /\b(duplicate|copy)\b/)) {
      ops.push({ op: "duplicateLayer", id: selected.id, newId: newId() });
      notes.push("duplicated");
    } else if (has(q, /\bfront\b/)) {
      ops.push({ op: "reorder", id: selected.id, to: "front" });
      notes.push("brought to front");
    } else if (has(q, /\b(send to back|behind)\b/)) {
      ops.push({ op: "reorder", id: selected.id, to: "back" });
      notes.push("sent to back");
    }
  }

  if (!ops.length) {
    if (capped.length) return { ok: false, message: `Nothing to change: ${capped.join(", ")}.` };
    return { ok: false, message: "I didn’t catch that. " + HINT };
  }
  const who = selected ? selected.name : wantsBg ? "Cover" : target ? target.name : "Cover";
  const limit = capped.length ? ` (${capped.join(", ")})` : "";
  return { ok: true, ops, message: `${who}: ${notes.join(", ")}${limit}` };
}
