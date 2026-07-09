# Agile process

Prismshot runs on lightweight Scrum. Phases from the [roadmap](roadmap.md) map to sprints.

## Cadence

| Artifact / event | How we do it |
| ---------------- | ------------ |
| Product backlog | `docs/roadmap.md` (phases) + per-sprint backlog files (`docs/sprints/`) |
| Sprint backlog | User stories with acceptance criteria, estimated in S/M/L |
| Sprint planning | Start of each phase: pick stories, confirm scope with the product owner (you) |
| Definition of Done | Code + tests green in CI, typecheck clean, showcased in the app, documented |
| Sprint review | Live demo in the browser at the end of each sprint |
| Retro | Short notes appended to the sprint file: what worked, what to change |

## Roles

- **Product owner:** Faizan — prioritizes, accepts stories, approves sprint completion.
- **Delivery:** Claude — designs, implements, tests, documents, demos.

## Story format

> As a `<user>`, I want `<capability>` so that `<outcome>`.
> **Acceptance criteria:** given/when/then bullets. **Estimate:** S/M/L.
