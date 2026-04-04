---
id: TASK-0027
title: 'CLI: task comment command'
status: in-progress
priority: medium
labels:
  - cli
  - comment
estimate: 1.5h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:06:01.088Z'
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

Append a comment to a task's comment thread. Supports piped stdin for long
agent outputs. Comment body is markdown.

## Usage

```
task comment [id] [body]
task comment t_abc123 "Investigated the issue, found root cause in auth.ts"
echo "Long output..." | task comment t_abc123
task comment t_abc123 --type handoff --body "Completed step 1/3"
```

## Flags

```
  body (positional or stdin)
  --type    comment | status-change | assignment | handoff | system (default: comment)
  --agent-id, --run-id
  --no-commit
  --json    Output the created comment as JSON
```

## Behavior

- Reads body from argument, or if `-` or no body, reads from stdin
- Appends to `comments` array (APPEND ONLY — never edits existing)
- New comment gets `c_` prefixed nanoid

## Acceptance Criteria

- [ ] Stdin piping works: `echo "progress" | task comment t_abc`
- [ ] Comments array is strictly append-only
- [ ] All comment types display correctly in `task show`
- [ ] `@mentions` preserved in body (no processing, just stored)
- [ ] `updated_at` on task updated after comment
