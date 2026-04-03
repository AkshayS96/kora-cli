---
id: TASK-0042
title: "tui/Board.tsx — kanban columns with WIP limits"
status: todo
priority: high
labels: [tui, kanban, board]
epic: EPIC-004
depends_on: [TASK-0041, TASK-0043]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Kanban board component. Renders 6 columns horizontally: BACKLOG → TODO →
IN-PROGRESS → BLOCKED → REVIEW → DONE. Each column contains scrollable
task cards. Supports WIP limit indicators from config.

## Column Layout

```
┌── BACKLOG ──┐  ┌──── TODO ───┐  ┌─ IN-PROGRESS ─┐  ┌─ BLOCKED ──┐ ...
│  12 tasks   │  │   8 tasks   │  │  3/5 ⚠ WIP    │  │  2 tasks   │
│             │  │             │  │                │  │            │
│ ┌─ Card ──┐ │  │ ┌─ Card ──┐ │  │ ┌─ Card ────┐ │  │            │
│ │ t_abc   │ │  │ │         │ │  │ │  ⟳ Agent  │ │  │            │
│ └─────────┘ │  │ └─────────┘ │  │ └──────────┘ │  │            │
└─────────────┘  └─────────────┘  └──────────────┘  └────────────┘
```

## Features

- Column headers show task count
- WIP limit shown as `{count}/{limit}` with warning color when at limit
- Exceeded WIP limit: column header turns red
- Selected column is visually highlighted (brighter border)
- Columns scroll independently if more cards than visible height
- New cards animate in (fade/slide) when `chokidar` fires

## Acceptance Criteria

- [ ] All 6 columns rendered (use config `columns` array)
- [ ] WIP limits from `.kora.yml` enforced visually
- [ ] Selected column highlighted with bright border
- [ ] Column widths distribute evenly across terminal width
- [ ] `h/l` switches focus between columns
- [ ] Task count updates live as tasks change status
