---
id: TASK-0028
title: 'CLI: task block command'
status: backlog
priority: medium
labels:
  - cli
  - block
estimate: 1h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:06:01.399Z'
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

Mark a task as blocked with a required reason. Sets status to `blocked`,
appends a system comment explaining the blocker.

## Usage

```
task block [id] --reason "Waiting on design approval from @alice"
task block t_abc123 -r "API endpoint not ready yet"
```

## Behavior

- Sets `status: blocked`
- Appends comment: type=`system`, body=`🚫 Blocked: {reason}`
- Records who blocked it (current user/agent)

## Acceptance Criteria

- [ ] `--reason` is required (error if missing)
- [ ] System comment includes actor identity and timestamp
- [ ] Auto-commits with `task: block {id}: {reason}`
