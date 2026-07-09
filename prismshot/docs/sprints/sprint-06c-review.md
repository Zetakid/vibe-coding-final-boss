# Sprint 6c — AI features, and an ad hoc arrow-parity pass (review)

**Sprint goal:** bring-your-own-key AI assistant (generate/explain/improve code, captions, social posts, screenshot OCR), plus — inserted mid-sprint at your request after you shared a Snappify screenshot — arrow parity (curve style, dash style, configurable markers). **Status: ✅ Done.**

## Delivered — AI features (6c)

- **Provider decision (per your call):** Anthropic only, called directly from the browser with your own API key. Anthropic's API supports this via an `anthropic-dangerous-direct-browser-access` header; OpenAI's API blocks direct browser calls entirely (no CORS), so supporting it would have meant adding a local server relay — you chose to skip that and keep this genuinely serverless.
- **`shared/stores/ai-store.ts`** — persisted (localStorage) API key + model choice. The key is sent nowhere except `api.anthropic.com`; there's no Prismshot server anywhere in the request path, local or otherwise.
- **`shared/lib/ai/client.ts`** — thin fetch wrapper around Anthropic's Messages API (`callClaudeText`, `callClaudeVision`), with a Zod-validated response shape and friendly error messages surfaced from Anthropic's own error payloads.
- **`shared/lib/ai/prompts.ts`** — pure prompt-building + response-parsing functions (`extractCodeBlock` pulls a fenced code block out of a response defensively, in case the model adds stray prose around it despite instructions). 7 unit tests.
- **`features/ai-assistant/`** — a new "AI" menu in the editor's top bar:
  - **Generate code** — describe what you want, pick a language, get it dropped into the selected code element (or a new one).
  - **Explain / Improve** — available when a code element is selected; Explain shows a plain-language summary, Improve shows a proposed rewrite with an Apply button.
  - **Caption & social post** — generates a slide caption or a short social post from the active slide's code, editable before copying or adding as a text element.
  - **Code from screenshot** — upload an image, Claude transcribes the code (vision call), insert as a new element or replace the selected one.
  - **AI settings** — where you paste your API key and pick a model (Sonnet 5 default, Opus 4.8, or Haiku 4.5).

## Delivered — Arrow parity (ad hoc, inserted mid-sprint)

You shared a screenshot of Snappify's arrow inspector and asked me to close part of the gap. Added, per your prioritization:

- **Curved vs. straight** — a quadratic-bezier curve option alongside the existing straight line, bowing by a fixed proportion of the arrow's length.
- **Dash style** — solid, dashed, or dotted stroke.
- **Configurable start/end markers** — none, arrow, dot, or square at either end (previously: always a fixed arrowhead at the end, nothing at the start).
- New `shared/lib/arrow-geometry.ts` — pure geometry math (control point, padding, endpoint placement) extracted so it's unit-tested independent of the SVG rendering. 6 tests.
- **Not done (you didn't prioritize it this round):** Snappify's "Advanced Styles" (opacity/hue/saturation) and "Position Constraints" (edge-anchoring for resize behavior) — happy to pick these up whenever you want them.

## Scope decisions (documented, not silent)

- **AI: Anthropic-only.** If you later want OpenAI or another provider, that requires a same-origin API route (still runs on your own machine, not a hosted server, but the key would briefly pass through local server code instead of going straight from the browser).
- **AI: no rate limiting/spend guardrails.** Since you bring your own key, usage and cost are between you and Anthropic — Prismshot doesn't meter or cap anything.
- **Arrow curve is a fixed bow ratio** (20% of length), not a draggable curve handle like some tools offer — matches the visual style in your screenshot without the added complexity of an editable control point.

## Verification

- **Tests:** 86/86 passing (11 files) — up from 73, with 7 new for AI prompt parsing and 6 new for arrow geometry.
- **Typecheck:** clean.
- **Build:** `next build` succeeds.
- **Dev server smoke test:** `/editor` returns 200 and renders.
- **Not verified:** I couldn't actually exercise the AI calls (would need a real Anthropic API key and network egress to api.anthropic.com from this sandbox, which I don't have), and couldn't drive real pointer interactions for the arrow's new curve/marker controls — no headless browser available here either. Please paste in a real key and click through Generate/Explain/Improve/Caption/Screenshot-OCR, and try the new arrow styles, before considering this fully done.

## Known follow-ups

- OpenAI (or other provider) support, if wanted — needs a local API route.
- Arrow: opacity/hue/saturation controls, position-constraint anchoring.
- Multi-selection transform box (from 6b).
- Previously deferred: zoom/pan keyframes + VS Code theme import (5d), plugin settings UI + template/registry fidelity reconciliation (6a), editable (non-rasterized) PPTX output, sticker/GIF sourcing revisit (6b).
