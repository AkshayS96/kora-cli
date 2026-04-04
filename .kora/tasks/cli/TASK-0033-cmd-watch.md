---
id: TASK-0033
title: 'CLI: task watch command'
status: review
priority: medium
labels:
  - cli
  - watch
  - streaming
  - agent
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T21:11:16.644Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0012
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

Watch `.tasks/` for file changes and stream events to stdout as newline-delimited
JSON. Designed for orchestrator agents to subscribe to board changes.

## Usage

```
task watch
  --format    json | pretty (default: json)
  --filter    event type filter: task.updated | task.created | task.complete
```

## Event Shape

```json
{"event":"task.updated","id":"t_abc","status":"blocked","title":"...","at":"2026-04-03T14:00:00Z","actor":"claude-opus-4"}
{"event":"task.created","id":"t_xyz","title":"New auth flow","at":"..."}
{"event":"task.completed","id":"t_def","at":"...","total_seconds":7200}
```

## Implementation

- Use `chokidar` to watch `.tasks/**/*.yml` (excluding `.locks/`)
- Debounce changes by 200ms to avoid double-firing on atomic rename
- Parse changed file with `core/store.ts` and emit typed event
- `--format pretty` prints colored human-readable lines

## Acceptance Criteria

- [ ] Exits cleanly on Ctrl+C (SIGINT)
- [ ] Ignores `.locks/` directory changes
- [ ] Debounced: rapid writes don't produce duplicate events
- [ ] `--format pretty` color-codes by actor type (amber=agent, blue=human)
- [ ] Works across network filesystems (polling fallback in chokidar)
