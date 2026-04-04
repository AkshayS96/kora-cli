---
id: TASK-0029
title: 'CLI: task unblock command'
status: blocked
priority: low
labels:
  - cli
  - unblock
estimate: 30m
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:06:05.971Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0028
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

Unblock a previously blocked task, setting status back to `in-progress`
and appending a system comment.

## Usage

```
task unblock [id]
task unblock t_abc123 --comment "Design approved, resuming work"
```

## Acceptance Criteria

- [ ] Sets `status: in-progress` (not `todo` — it was claimed before being blocked)
- [ ] Appends system comment: `✅ Unblocked by @{actor}`
- [ ] Optional `--comment` flag appends additional context
- [ ] Auto-commits
