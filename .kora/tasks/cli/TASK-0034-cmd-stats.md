---
id: TASK-0034
title: 'CLI: task stats command'
status: in-progress
priority: low
labels:
  - cli
  - stats
  - analytics
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T23:53:39.953Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: unassigned
  id: ''
depends_on:
  - TASK-0012
  - TASK-0015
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

Print board statistics: tasks by status, by assignee, total time tracked,
velocity (tasks completed per day/week), blocked count, and WIP metrics.

## Usage

```
task stats
  --format    table | json (default: table)
  --period    7d | 30d | all (default: 7d for velocity)
  --assignee  Scope to specific assignee
```

## Output Sections

1. **Task Counts by Status** — table: status → count
2. **By Assignee** — table: assignee → open/done/blocked counts
3. **Time Totals** — total `total_seconds` across all done tasks
4. **Velocity** — tasks completed per day (rolling average over `--period`)
5. **Blocked** — count + list of blocked task IDs
6. **WIP** — current in-progress count vs. WIP limit from config

## Acceptance Criteria

- [ ] Velocity computed as `done tasks in period / days in period`
- [ ] `--format json` outputs a clean stats object
- [ ] WIP limit warning if `in-progress > wip_limits.in-progress` from config
- [ ] All durations formatted as "2h 15m" not seconds
