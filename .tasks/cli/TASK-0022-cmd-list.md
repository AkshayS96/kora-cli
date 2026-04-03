---
id: TASK-0022
title: 'CLI: task list command'
status: backlog
priority: high
labels:
  - cli
  - list
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:05:57.776Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0012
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

List tasks with rich filtering. The default table output is colored and formatted
for humans. `--json` returns a JSON array. `--ids` returns only IDs for scripting.

## Flags

```
task list
  --status     Filter by status (repeatable)
  --assignee   Filter by assignee ID
  --label      Filter by label (repeatable)
  --priority   Filter by priority
  --mine       Tasks assigned to current user/agent
  --available  Unassigned + no unresolved blockers (agent-friendly)
  --folder     Only search in specific subfolder
  --format     table | json | ids (default: table)
  --agent-id   Set agent identity for --mine
  --run-id     Agent run ID
```

## Table Output Format

```
ID           TITLE                      STATUS       PRIORITY  ASSIGNEE    LABELS
t_k2mxp9af  Implement auth flow        in-progress  high      @alice      backend,auth
t_x9pq1zab  Write unit tests           todo         medium    unassigned  testing
```

## Acceptance Criteria

- [ ] `--available` correctly filters: `assigned_to.type = unassigned` AND all `depends_on` tasks are `done`
- [ ] `--format ids` prints one ID per line (for shell script loops)
- [ ] Table is colored: status with status-specific color, priority colored
- [ ] Empty results print friendly "No tasks found" message (not error)
- [ ] Searches all `.tasks/` subfolders unless `--folder` specified
