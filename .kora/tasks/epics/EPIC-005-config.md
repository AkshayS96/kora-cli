---
id: EPIC-005
title: "Config & Schema"
status: todo
priority: medium
labels: [config, schema]
epic: null
depends_on: [EPIC-001]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Configuration loading, validation, and schema management. Includes `.kora.yml`
schema (Zod), loader module, and the SPEC.md reference document.

## Child Tasks

- [ ] TASK-0050 — `config/load.ts` — load + validate `.kora.yml` with Zod (`config/`)
- [ ] TASK-0051 — `.kora.yml` default template with all valid fields (`config/`)
- [ ] TASK-0052 — `SPEC.md` — schema reference document (`docs/`)

## Acceptance Criteria

- [ ] Config loader merges file values with sensible defaults
- [ ] Zod validation reports clear errors for malformed config
- [ ] Branch-aware git mode respected from config
- [ ] WIP limits enforced in TUI from config
