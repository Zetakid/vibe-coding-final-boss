# Development guide

## Prerequisites

- Node.js ≥ 20, pnpm ≥ 9 (`corepack enable`)
- Docker (optional until Phase 5)

## Setup

```bash
git clone <repo> && cd prismshot
pnpm install
cp .env.example .env        # only needed from Phase 5
pnpm dev                    # http://localhost:3000
```

Dev services (Phase 5+): `docker compose up -d` starts Postgres 16, Redis 7, and MinIO (console at http://localhost:9001).

## Everyday commands

| Command | What it does |
| ------- | ------------ |
| `pnpm dev` | All apps via Turborepo |
| `pnpm --filter web dev` | Just the web app |
| `pnpm --filter @prismshot/ui test` | UI package tests (Vitest, watch with `vitest`) |
| `pnpm typecheck` / `pnpm test` / `pnpm build` | Workspace-wide, cached |
| `pnpm format` | Prettier |

## Adding a UI component

1. Create `packages/ui/src/components/<name>.tsx` — Radix primitive if interactive, `cva` for variants, tokens only (no raw colors).
2. Export it from `packages/ui/src/index.ts`.
3. Add `<name>.test.tsx` beside it (render, interaction, a11y basics).
4. Showcase it on `apps/web/src/app/design/page.tsx`.
5. Document anything non-obvious in `docs/design-system.md`.

## Adding a feature (FSD)

Create the slice in the correct layer (`features/<verb-noun>/`), keep imports pointing downward only (see `docs/architecture.md`), colocate tests, and expose a single public `index.ts` per slice.

## Conventions

- TypeScript strict; no `any` without a `// why` comment.
- Zod schema at every external boundary (API, forms, plugin inputs).
- Commits: Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `test:`, `chore:`).
- CI must be green (format, typecheck, test, build) before merge.
