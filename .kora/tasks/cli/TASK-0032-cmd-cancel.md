---
id: TASK-0032
title: 'CLI: task cancel command'
status: in-progress
priority: low
labels:
  - cli
  - cancel
estimate: 45m
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T23:53:09.216Z'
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

Cancel a task with a required reason. Sets status to `cancelled`, appends
system comment, does not delete the file (YAML files are never deleted).

## Usage

```
task cancel [id] --reason "Superseded by TASK-0099"
```

## Acceptance Criteria

- [ ] `--reason` required
- [ ] Task file is never deleted (status field updated only)
- [ ] System comment appended with reason and actor
- [ ] Cancelled tasks hidden by default in `task list` (show with `--status cancelled`)
