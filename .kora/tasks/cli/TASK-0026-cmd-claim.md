---
id: TASK-0026
title: 'CLI: task claim command (race-safe)'
status: backlog
priority: critical
labels:
  - cli
  - claim
  - concurrency
estimate: 3h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:59.862Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0014
  - TASK-0012
  - TASK-0015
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

Race-safe claim command. The most critical CLI command for multi-agent workflows.
Uses optimistic locking from `core/lock.ts`. Atomic — prevents two agents from
claiming the same task simultaneously.

## Protocol (from spec)

1. Write `.tasks/.locks/{id}.lock` with agent ID + timestamp
2. Git pull + read current task file
3. If `assigned_to` is different agent → CONFLICT → exit 1
4. If not claimed → update file, delete lock, git commit

## Usage

```
task claim [id]
  --agent-id   Required for agents (or KORA_AGENT_ID env)
  --run-id     Required for agents (or KORA_RUN_ID env)
  --no-commit  Skip git commit
```

## Output

- Success: `CLAIMED t_abc123` (stdout) + exit 0
- Conflict: `CONFLICT: already claimed by claude-opus-4:run_xyz` (stdout) + exit 1
- Not found: error to stderr + exit 2

## Acceptance Criteria

- [ ] Uses `core/lock.ts` for locking
- [ ] Sets `status: in-progress`, records `started_at`
- [ ] Clears stale locks (>30s) before attempting claim
- [ ] Exit codes: 0=success, 1=conflict, 2=not-found
- [ ] Works with `KORA_AGENT_ID` and `KORA_RUN_ID` env vars
- [ ] Adds system comment: "Claimed by claude-opus-4 (run_xyz)"
