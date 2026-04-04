---
id: TASK-0025
title: 'CLI: task assign command'
status: in-progress
priority: medium
labels:
  - cli
  - assign
estimate: 1h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:59.433Z'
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

Assign a task to a human or agent. Sets `assigned_to` block, records `claimed_at`,
infers actor type (human if starts with `@`, agent if it matches a known agent ID
in config, otherwise human).

## Usage

```
task assign [id] [assignee]
task assign t_abc123 @alice
task assign t_abc123 claude-opus-4
task assign t_abc123 --unassign    # clear assignment
```

## Behavior

- Appends an `assignment` system comment: "Assigned to @alice by @bob at ..."
- Sets `assigned_to.type` based on heuristic / config lookup
- `--unassign` clears `assigned_to` back to `unassigned` type

## Acceptance Criteria

- [ ] System comment appended with timestamp and actor
- [ ] `claimed_at` set to now
- [ ] `--unassign` clears assignment and adds system comment
- [ ] Actor type inferred correctly from config `agents.known` list
