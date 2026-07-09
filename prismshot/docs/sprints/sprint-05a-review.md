# Sprint 5a — Local workspace (review)

**Sprint goal:** Multiple projects on one machine, no cloud. **Status: ✅ Done.**

## Delivered

- **Workspace store** (persisted): create, open, duplicate, trash/restore, delete-forever, JSON import with schema validation; legacy single-doc autosave auto-migrates into the first project.
- **/projects dashboard**: preview cards derived from each document (background + chrome), relative timestamps, actions menu, Trash tab, Import/Export JSON, New project.
- **Editor integration**: `?p=<id>` deep links, `useProjectSync` mirrors every edit into the workspace record, Projects button in the editor header.

## Verification

32/32 web tests · typecheck · production build · live demo (create → open → verified deep link) ✅

## Retro

- **Worked:** JSON import/export doubles as backup and as the future cloud-sync format.
- **Bug found in demo:** app theme (light/dark) only applies via the editor's hook — /projects reverts to dark after full reload. Fix: move theme bootstrapping to root layout (queued 5b).
