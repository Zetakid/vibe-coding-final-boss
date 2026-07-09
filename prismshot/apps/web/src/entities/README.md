# entities/ (FSD layer)

Business entities: `snippet`, `project`, `theme`, `template`, `user`, `organization`.
Each entity owns its model (types + Zod schemas), read-only UI, and state selectors.
May import from `shared/` only.
