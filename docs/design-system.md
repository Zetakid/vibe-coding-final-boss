# Design system

Prismshot's interface is **dark-first, minimal, and token-driven** — closer to Linear/Raycast/Vercel than to a traditional web app. The light theme is an opt-in override (`.light` on `<html>`).

## Identity — "Darkroom"

- **Name:** Prismshot. **Motif:** light through glass. The UI is the optical lab: warm near-black graphite, monochrome controls, and one sharp **amber beam** accent (a darkroom safelight). Color belongs to the user's artwork, never to the chrome.
- **Brand gradient:** deep amber → gold → white-hot (`--prism-from/via/to`), used sparingly: primary CTA (`variant="prism"`), hero text. Never as large surface fills. No purple, no blue-violet — deliberately outside the default "AI gradient" palette.
- **Typography:** Instrument Sans (UI) + JetBrains Mono (code, labels, kbd) via `next/font`.
- **Voice:** confident, terse, developer-native.

## Tokens

Defined in `packages/ui/src/styles/tokens.css` as CSS variables (OKLCH), mapped into Tailwind v4 via `@theme inline` in the app's `globals.css`.

| Group | Tokens |
| ----- | ------ |
| Surfaces | `background`, `surface`, `card`, `popover` (four elevation steps) |
| Text | `foreground`, `muted-foreground` |
| Brand | `primary`, `accent`, `prism-from/via/to` |
| Semantic | `secondary`, `destructive`, `success`, `warning` |
| Lines | `border`, `input`, `ring` |
| Geometry | `--radius` (10px base; sm/md/lg/xl derived) |

Rules: components reference tokens only — never raw colors. New colors enter through `tokens.css`, both themes, with contrast checked (WCAG AA: 4.5:1 body text, 3:1 large text/UI).

## Typography & spacing

- Sans: Instrument Sans; Mono: JetBrains Mono — loaded with `next/font/google`, wired via `--font-geist-*` CSS variables.
- Type scale: 12 / 14 (default) / 16 / 18 / 24 / 30 / 48. UI text is 14px.
- Spacing: Tailwind 4px grid. Panels pad 16–24px; controls gap 8–12px.

## Motion

- Durations: 150ms (hover/state), 200–250ms (overlays), spring for canvas interactions (Framer Motion, Phase 2+).
- `prefers-reduced-motion` is honored globally in `tokens.css`.

## Components (Phase 1)

`Button` (7 variants incl. `prism`, 4 sizes, `asChild`), `Badge`, `Card` family, `Input`, `Textarea`, `Label`, `Switch`, `Slider`, `Tabs`, `Dialog`, `DropdownMenu`, `Tooltip`, `Separator`, `Skeleton`, `Kbd`.

All are Radix-based where interaction exists (focus trapping, ARIA, keyboard support come from primitives), styled via `cva` variants, merged with `cn()`. Live showcase: run the app and open **`/design`**.

## Accessibility baseline

- Every interactive component: visible `focus-visible` ring using `--ring`.
- Radix primitives supply roles, labels, and keyboard behavior; custom components must document their keyboard map.
- Icon-only buttons require `aria-label` (see `/design` for the pattern).
