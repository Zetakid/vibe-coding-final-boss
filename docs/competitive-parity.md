# Competitive parity — Snappify Team plan ($32/mo) vs Prismshot

Source: snappify.com/pricing (fetched 2026-07-06). Goal: match or exceed every top-tier capability, free and self-hosted.

## Parity map

| Snappify Team feature | Prismshot status | Where |
| --------------------- | ---------------- | ----- |
| Unlimited snaps + folders, cloud sync | Local projects unlimited today; folders + cloud sync later | ✅ 5a / 🕐 7a |
| Unlimited slides per presentation | Planned | 🕐 5b |
| Multi-element slides: text, arrows, images, video, forms | **Gap — biggest one.** Element/canvas system | 🕐 5b–5c |
| Snapping guidelines, multi-selection, export selected element | Part of element system | 🕐 5c |
| Code editor per slide (unlimited) | One per card today; multi-element covers it | 🕐 5b |
| Code highlighting, Google Fonts | ✅ Shiki (6 themes, 22 langs), next/font; more in 5d | ✅ / 🕐 5d |
| MP4 + GIF video export, 60 fps, 4× scale | GIF ✅ (deterministic); MP4/60fps needs render worker | ✅ / 🕐 7c |
| AI explanations (500/mo) | Planned, BYO-key = **unlimited** | 🕐 6b |
| Share public URL + embedding (1,000 views/mo) | Planned; self-hosted = **no view caps** | 🕐 7b |
| Automation API (5,000 calls/mo) | Planned REST `/api/v1`; self-hosted = **uncapped** | 🕐 7c |
| VS Code extension + IntelliJ plugin | Planned (new) | 🕐 6d |
| Team members (4) | Orgs/teams, no seat limit | 🕐 7b |
| Image upload 5 GB | 4 MB/image local now; S3 later | ✅ / 🕐 7a |
| Desktop app | Optional (Tauri) post-v1 | Backlog |
| Watermark removal, priority support | No watermarks ever (toggle is user's choice); community support | ✅ |

## Beyond parity — proposed differentiators

1. **CLI + GitHub Action** — generate snippet images/GIFs in CI from source files; auto-refresh README/docs visuals on every merge. (Snappify has API; nobody has first-class CI.)
2. **Git diff cards** — paste a diff or PR URL → before/after or unified-diff card with add/remove highlighting. Perfect for code-review content.
3. **Terminal session replay** — import asciinema/script recordings → animated terminal card → GIF.
4. **Diagram element** — Mermaid rendering inside slides (architecture + code in one visual).
5. **Static-site embeds** — official Docusaurus/Astro/Next MDX components rendering interactive, accessible (real text, not images) snippets from project JSON.
6. **Plugin marketplace** — community themes/templates/exporters (6a SDK makes this structural, not bolted on).
7. **Streaming overlay mode** — transparent-background live view for OBS; type code on stream with the typing animation.
8. **Accessibility exports** — auto alt-text for exported images; accessible HTML embed variant.
9. **Local-first forever** — everything works offline with no account; cloud is optional sync, not a gate. This is the structural advantage no SaaS can copy.

## Pricing posture

Everything in their $32/mo tier ships free and self-hosted in Prismshot. Sustainability path (post-v1): optional managed hosting + support, never feature gates.
