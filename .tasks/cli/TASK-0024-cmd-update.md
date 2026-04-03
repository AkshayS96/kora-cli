---
id: TASK-0024
title: 'CLI: task update command'
status: backlog
priority: medium
labels:
  - cli
  - update
estimate: 1.5h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:58.852Z'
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

Update one or more fields on an existing task. Each flag maps directly to a task
field. Adds a `status-change` system comment when status changes.

## Flags

```
task update [id]
  --status      New status value
  --priority    New priority value
  --estimate    New estimate string
  --due         New due date
  --label       Add a label (repeatable, additive)
  --remove-label  Remove a label
  --description New description
  --title       New title
  --no-commit   Skip git commit
  --agent-id    Agent identity
  --run-id      Run ID
  --json        Output updated task as JSON
```

## Acceptance Criteria

- [ ] Status changes auto-append a `status-change` comment to thread
- [ ] `updated_at` always updated on write
- [ ] `--label` adds to existing labels without replacing
- [ ] `--remove-label` removes specific label
- [ ] Prints diff of changed fields in human mode
