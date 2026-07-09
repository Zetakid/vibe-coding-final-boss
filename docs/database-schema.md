# Database schema

Source of truth: [`packages/db/prisma/schema.prisma`](../packages/db/prisma/schema.prisma). Activated in Phase 5; maintained from Phase 1 so every phase designs against the real model.

## Entity overview

```
User ─┬─ Session / Account / Verification     (Better Auth)
      ├─ Membership ── Organization ── Template
      ├─ Asset                                 (S3 objects: uploads, fonts, exports)
      ├─ Comment
      └─ Project ─┬─ ProjectVersion            (history & named snapshots)
                  ├─ ShareLink                 (public/private links + permission)
                  ├─ Comment                   (anchored to document nodes)
                  └─ Folder                    (self-referencing tree)
Theme                                          (normalized syntax-theme tokens)
```

## Key modeling choices

- **`Project.document` is JSON** — the entire editor state (scene graph, code, styles, timeline) in one versioned blob with `schemaVersion` for migrations. Relational tables handle ownership, sharing, and search metadata; the document stays opaque and portable (import/export = the JSON itself).
- **Soft delete** via `Project.deletedAt` powers trash & recovery.
- **`ProjectVersion`** rows are immutable copies — autosave checkpoints plus user-named snapshots.
- **`Asset`** stores only S3 keys and metadata; binary data never enters Postgres.
- **`Theme.tokens`** is a normalized format; importers convert VS Code / Shiki / Prism themes into it, exporters convert back.
- **Billing-ready:** organizations + memberships give a natural place to attach subscription state later without schema surgery.
