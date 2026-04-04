---
id: TASK-0020
title: 'CLI: task init command'
status: backlog
priority: critical
labels:
  - cli
  - init
estimate: 1h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:56.444Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0012
  - TASK-0013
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

Initialize `.tasks/` directory and `.kora.yml` in the current git repository.
Run once per project. Safe to re-run (idempotent).

## Behavior

1. Check if current dir is a git repo (warn if not)
2. Create `.tasks/` dir if not exists
3. Create `.tasks/.gitkeep` 
4. Create `.kora.yml` with default config (skip if exists, unless `--force`)
5. Add `.tasks/.locks/` to `.gitignore`
6. Print success summary

## Flags

- `--force` — overwrite existing `.kora.yml`
- `--name [name]` — set board name in config

## Acceptance Criteria

- [ ] Idempotent: running twice doesn't error
- [ ] Prints clear success message with next steps
- [ ] `.gitignore` entry added without duplicating existing entries
- [ ] Works in non-git directories (with warning)
