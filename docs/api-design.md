# API design (tRPC)

Implemented starting Phase 2 (render/export) and Phase 5 (persistence). This document is the contract.

## Router map

```ts
appRouter
├─ project
│  ├─ list(filter: { folderId?, kind?, search?, trashed? })
│  ├─ get(id)                → { project, document }
│  ├─ create({ kind, document, templateId? })
│  ├─ update(id, patch)      // autosave; debounced client-side
│  ├─ duplicate(id)
│  ├─ trash(id) / restore(id) / destroy(id)
│  └─ versions
│     ├─ list(projectId)
│     ├─ snapshot(projectId, label?)
│     └─ restore(versionId)
├─ export
│  ├─ image({ document, format: "png"|"jpeg"|"svg"|"pdf", scale, transparent, preset? })
│  ├─ video({ projectId, format: "mp4"|"gif"|"webm", fps, quality })   // async job
│  └─ job.status(jobId)      // Redis-backed queue
├─ template
│  ├─ list(category?) / get(id) / createFromProject(projectId)
├─ theme
│  ├─ list() / get(id) / import({ source: "vscode"|"shiki"|"prism", payload }) / export(id)
├─ asset
│  ├─ requestUpload({ kind, mimeType, sizeBytes }) → presigned S3 URL
│  └─ list(kind?) / delete(id)
├─ share
│  ├─ createLink(projectId, permission, expiresAt?) / revoke(linkId) / resolve(token)
├─ org
│  ├─ create / update / members.list / members.invite / members.setRole / members.remove
├─ ai            (Phase 6 — provider-pluggable)
│  ├─ generateSnippet({ prompt, language })
│  ├─ explain({ code, language })
│  ├─ caption({ document })
│  └─ ocr({ imageAssetId }) → editable snippet
└─ user
   ├─ me / updateProfile / usage
```

## Conventions

- **Validation:** every procedure input/output is a Zod schema exported from the owning entity (`entities/*/model`). Schemas are shared with forms (React Hook Form + zodResolver).
- **Auth:** `protectedProcedure` (session required) and `orgProcedure(role)` middlewares; public procedures only for `share.resolve` and public gallery reads.
- **Errors:** typed `TRPCError` codes; never leak internals. Rate limiting via Redis on export and AI routes.
- **Async jobs:** video export and AI tasks return a `jobId`; clients poll `export.job.status` (upgraded to SSE later).
- **Public REST facade (Phase 6):** `/api/v1/*` maps a stable subset (create project, render image, list templates) for integrations and the plugin SDK — versioned, API-key authenticated.
