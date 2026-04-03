---
id: TASK-0035
title: 'CLI: task export command'
status: in-progress
priority: low
labels:
  - cli
  - export
estimate: 1.5h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T23:53:41.518Z'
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

Export the full task board to a portable format: CSV, JSON array, or Markdown
report. Useful for external tools, reporting, and archiving.

## Usage

```
task export
  --format    csv | json | markdown (default: json)
  --output    Output file path (default: stdout)
  --status    Filter by status before export
  --folder    Limit to specific subfolder
```

## Markdown Format

Generates a full board report with sections per status, task cards with
metadata and comments. Suitable for sharing as a GitHub issue or wiki page.

## Acceptance Criteria

- [ ] CSV includes headers and all top-level fields (no nested objects)
- [ ] JSON exports full task objects including comments and time tracking
- [ ] Markdown generates a well-structured report with task tables
- [ ] `--output` writes to file; without it, pipes to stdout
