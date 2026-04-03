---
id: TASK-0032
title: "CLI: task cancel command"
status: todo
priority: low
labels: [cli, cancel]
epic: EPIC-003
depends_on: [TASK-0012, TASK-0013]
assigned_to: unassigned
estimate: "45m"
created_at: 2026-04-03T14:00:00Z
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
