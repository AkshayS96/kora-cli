---
id: TASK-0023
title: 'CLI: task show command'
status: blocked
priority: medium
labels:
  - cli
  - show
estimate: 2h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:06:40.653Z'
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

Show full task detail: all metadata, time tracking, comment thread, context
handoff block, and dependency list. Default format is a rich colored terminal
output. Also supports `yaml`, `json`, and `markdown` output formats.

## Flags

```
task show [id]
  --format    yaml | json | markdown | pretty (default: pretty)
  --json      Shorthand for --format json
```

## Pretty Output Sections

1. **Header** — ID, title, status badge, priority badge
2. **Metadata table** — created_by, assigned_to, labels, estimate, dates
3. **Dependencies** — lists blocking + blocked-by tasks with their status
4. **Time Tracking** — total time, session list
5. **Context Handoff** — if present, boxed section with summary/next-steps
6. **Comment Thread** — chronological, with author + timestamp + type icon

## Acceptance Criteria

- [ ] Status shown as colored badge (e.g., 🟡 in-progress)
- [ ] Context handoff rendered in a distinct box (different background/border)
- [ ] Comment types differentiated: 💬 comment, 🔄 status-change, 🤝 handoff
- [ ] `--format markdown` outputs valid GitHub-flavored markdown
- [ ] `--format json` outputs full task object as JSON
- [ ] Relative timestamps with `(absolute)` in parentheses
