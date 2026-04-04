---
id: TASK-0021
title: 'CLI: task create command'
status: in-progress
priority: high
labels:
  - cli
  - create
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:56.548Z'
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

Create a new task file in `.tasks/`. Title can be passed as a positional argument
or prompted interactively. Prints the created task ID on stdout for agent chaining.

## Flags

```
task create [title]
  --description, -d    Task description (markdown)
  --label, -l          Labels (repeatable): -l bug -l frontend
  --priority, -p       low | medium | high | critical (default: medium)
  --estimate, -e       Time estimate: "2h", "30m", "3d"
  --due                Due date: ISO8601 or natural "next friday"
  --assign             Username or agent ID
  --depends-on         Task ID(s) this task depends on (repeatable)
  --spawn-from         Parent task ID (for subtasks)
  --folder             Subfolder under .tasks/ (default: misc)
  --agent-id           Agent identity
  --run-id             Agent run/session ID
  --no-commit          Skip git commit
  --json               Output created task as JSON
```

## Output (human mode)

```
✓ Task created: t_k2mxp9af
  Title: Implement auth flow
  Status: todo | Priority: medium
  File: .tasks/misc/t_k2mxp9af-implement-auth-flow.yml
```

## Output (--json mode)

```json
{"id": "t_k2mxp9af", "title": "...", "status": "todo", ...}
```

## Acceptance Criteria

- [ ] Task ID printed alone on stdout in `--json` mode (for `$(task create ...)` chaining)
- [ ] `--folder` allows placing task in any `.tasks/` subfolder
- [ ] `--spawn-from` sets `spawned_from` and adds child reference to parent task
- [ ] Slug generated from title (lowercase, hyphens, max 40 chars)
- [ ] Auto-commits with message `task: create {id}: {title}`
