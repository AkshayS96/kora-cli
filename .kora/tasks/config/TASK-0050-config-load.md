---
id: TASK-0050
title: config/load.ts — load + validate .kora.yml
status: in-progress
priority: high
labels:
  - config
  - zod
  - validation
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-04T00:04:37.096Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0001
time_tracking:
  started_at: null
  paused_at: null
  completed_at: null
  sessions: []
  total_seconds: 0
comments: []
metadata: {}
---
## Description

Config loader that finds, reads, and validates `.kora.yml` from the
current working directory (or ancestors). Returns typed config with defaults
merged in. Used by all CLI commands and the TUI.

## Config Schema (Zod)

```typescript
const ConfigSchema = z.object({
  version: z.literal(1),
  board: z.object({
    name: z.string().default('My Project'),
    columns: z.array(z.string()).default(['backlog','todo','in-progress','blocked','review','done']),
    wip_limits: z.record(z.number()).default({ 'in-progress': 5 }),
  }).default({}),
  git: z.object({
    auto_commit:   z.boolean().default(true),
    commit_prefix: z.string().default('task:'),
    branch_aware:  z.boolean().default(true),
  }).default({}),
  agents: z.object({
    known: z.array(z.object({
      id:      z.string(),
      display: z.string(),
      color:   z.string(),
    })).default([]),
    require_run_id: z.boolean().default(true),
  }).default({}),
  notifications: z.object({
    on_block:    z.array(z.string()).default([]),
    on_complete: z.array(z.string()).default([]),
  }).default({}),
})

export type Config = z.infer<typeof ConfigSchema>
```

## Load Strategy

1. Search for `.kora.yml` starting from `cwd` up to git root
2. Parse YAML with `js-yaml`
3. Validate with Zod (throw clear error if invalid)
4. Merge with defaults
5. Cache per process (singleton)

## Acceptance Criteria

- [ ] Works when `.kora.yml` is missing (full defaults)
- [ ] Walks up directory tree to find config (like `.gitignore` discovery)
- [ ] Zod validation errors show exact field path and expected type
- [ ] Config cached as module singleton (one disk read per process)
- [ ] Exported `getConfig()` function (not a class)
