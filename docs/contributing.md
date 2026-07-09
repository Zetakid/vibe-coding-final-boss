# Contributing to Prismshot

Thanks for helping build the leading open-source developer graphics platform. All contributions are MIT licensed.

## Ways to contribute

Bug reports and feature requests (GitHub issues), code (see below), themes and templates (Phase 3+), plugins (Phase 6+), documentation, and design feedback.

## Pull request flow

1. Fork and branch from `main`: `feat/<short-name>` or `fix/<short-name>`.
2. Follow the [development guide](development.md) — setup, layer rules, and component conventions.
3. Add or update tests for anything you change. New UI components need tests and a `/design` showcase entry.
4. Run `pnpm format && pnpm typecheck && pnpm test && pnpm build` locally.
5. Open a PR with a Conventional Commit title and a short description of *why*.

Small, focused PRs merge fast. Large PRs should start as an issue or discussion first — especially anything touching the document schema (`Project.document`), which requires a `schemaVersion` bump and a migration note.

## Code standards

TypeScript strict, tokens-only styling in UI code, Zod at boundaries, accessibility is non-negotiable (keyboard path + ARIA for every interactive element).

## Conduct

Be kind, be constructive, assume good intent. Harassment of any kind is not tolerated.
