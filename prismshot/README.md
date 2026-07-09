# Prismshot

**Beautiful code, refracted.** Prismshot is an open-source platform for creating polished code snippet graphics, animated code walkthroughs, social media visuals, and developer presentations. Self-hostable, plugin-extensible, MIT licensed.

> Status: **Sprint 4 complete** — working editor with on-card editing, templates, mesh/image backgrounds, typing animation, GIF/PNG/SVG export, and presentation mode. Cloud accounts and collaboration land in Sprint 5+.

## Quick start

```bash
pnpm install
pnpm dev          # starts apps/web on http://localhost:3000
```

Optional dev infrastructure (Postgres, Redis, MinIO — used from Phase 5):

```bash
docker compose up -d
```

## Monorepo layout

| Path              | Package          | Purpose                                          |
| ----------------- | ---------------- | ------------------------------------------------ |
| `apps/web`        | `web`            | Next.js app (App Router, Feature-Sliced Design)  |
| `packages/ui`     | `@prismshot/ui`  | Design system: tokens + component library        |
| `packages/db`     | `@prismshot/db`  | Prisma schema and database client (Phase 5)      |
| `docs/`           | —                | Architecture, API design, contributing, roadmap  |

## Commands

| Command          | Description                        |
| ---------------- | ---------------------------------- |
| `pnpm dev`       | Run all apps in dev mode           |
| `pnpm build`     | Build all packages and apps        |
| `pnpm test`      | Run unit tests (Vitest)            |
| `pnpm typecheck` | TypeScript across the workspace    |
| `pnpm format`    | Prettier                           |

## Documentation

| Document | Purpose |
| -------- | ------- |
| [BRD](docs/brd.md) | Business requirements: objectives, scope, FRs/NFRs, metrics, risks |
| [HLD](docs/hld.md) | High-level design: architecture, diagrams, pipelines, deployment |
| [Architecture](docs/architecture.md) | ADRs, module map, layer rules |
| [API design](docs/api-design.md) | tRPC router contract |
| [Database schema](docs/database-schema.md) | Data model + ERD (Prisma source in `packages/db`) |
| [Design system](docs/design-system.md) | Darkroom identity, tokens, components, a11y |
| [Development guide](docs/development.md) | Setup, commands, conventions |
| [Contributing](docs/contributing.md) | PR flow, standards, conduct |
| [Roadmap](docs/roadmap.md) · [Process](docs/process.md) · [Sprints](docs/sprints/) | Agile plan, cadence, reviews & retros |

## License

MIT — see [LICENSE](LICENSE).
