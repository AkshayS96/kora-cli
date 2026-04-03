---
id: EPIC-002
title: "Core Library"
status: todo
priority: critical
labels: [core, backend]
epic: null
depends_on: [EPIC-001]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Implement `src/core/` — the foundational data layer that all CLI commands and
the TUI depend on. Includes: Zod schemas, file-based task store, git wrapper,
optimistic locking, time tracking helpers, and nanoid ID generation.

## Child Tasks

- [ ] TASK-0010 — `core/task.ts` — Zod schema + TypeScript types (`core/`)
- [ ] TASK-0011 — `core/ids.ts` — nanoid task ID generator (`core/`)
- [ ] TASK-0012 — `core/store.ts` — read/write tasks atomically from `.tasks/` (`core/`)
- [ ] TASK-0013 — `core/git.ts` — simple-git wrapper for auto-commits (`core/`)
- [ ] TASK-0014 — `core/lock.ts` — optimistic locking for claim with 30s TTL (`core/`)
- [ ] TASK-0015 — `core/time.ts` — time tracking helpers (start/pause/complete/compute) (`core/`)

## Acceptance Criteria

- [ ] All core modules export clean TypeScript types
- [ ] Zod schema validates all task fields with proper error messages
- [ ] Atomic writes: `.tmp` → rename pattern
- [ ] Lock files have 30s TTL, stale locks are auto-cleared
- [ ] All timestamps in UTC ISO8601
