---
id: TASK-0031
title: 'CLI: task complete command'
status: in-progress
priority: high
labels:
  - cli
  - complete
estimate: 1h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T23:53:07.649Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: human
  id: akshaysolanki
depends_on:
  - TASK-0015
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

Mark a task as done. Records `completed_at`, computes final `total_seconds`,
sets status to `done`. Optionally override computed time.

## Usage

```
task complete [id]
  --time-spent   Override computed time: "2h 15m"
  --comment      Optional completion note
  --agent-id, --run-id
  --no-commit
  --json
```

## Behavior

1. Sets `status: done`
2. Sets `time_tracking.completed_at` to now
3. Closes any open time tracking session
4. Recomputes `total_seconds` (or uses `--time-spent` override)
5. Appends system comment: `✅ Completed by {actor} in {duration}`
6. Commits

## Acceptance Criteria

- [ ] `total_seconds` correctly computed from sessions
- [ ] `--time-spent` parses estimate string and sets `total_seconds` override
- [ ] System comment includes formatted duration
- [ ] Unblocks any tasks that `depends_on` this task (system comment on those tasks)
