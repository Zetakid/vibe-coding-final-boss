# Sprint 2 — Editor & first export (backlog)

**Sprint goal:** A user can paste code, style it into a beautiful card, and export a PNG.

## Stories (proposed — awaiting product owner approval)

### 1. Code editing (M)
As a developer, I want to paste/type code into a Monaco editor with syntax highlighting, language selection, line numbers, and word wrap, so that my snippet looks correct before styling.
- Given the editor page, when I paste TypeScript, then it is highlighted and the language can be switched manually.

### 2. Scene-graph renderer (L)
As the platform, I need a `packages/renderer` that turns a JSON document into pixels (Canvas) and vectors (SVG), so preview and export always match.
- Given a document, when rendered at 1x and 2x, then output is pixel-consistent and unit-tested against fixtures.

### 3. Code card chrome (M)
As a user, I want window/terminal/editor frame styles with rounded corners, shadows, padding, and window controls, so my card looks polished.
- Given a card, when I switch chrome style, then the preview updates live.

### 4. Backgrounds v1 (S)
As a user, I want solid colors and linear gradients behind my card, so exports look share-ready. (Full background engine lands in Sprint 3.)

### 5. PNG export + clipboard (M)
As a user, I want to export PNG (1x/2x/3x, transparent option) and copy to clipboard, so I can post it anywhere.
- Given a styled card, when I click Export, then a PNG downloads at the chosen scale; Copy puts it on the clipboard.

### 6. Editor state with undo/redo (M)
As a user, I want undo/redo across all edits, so I can experiment safely. (Zustand + command history.)

## Out of scope this sprint

Templates, themes marketplace, animation, auth, persistence (documents live in memory/localStorage until Sprint 5).
