---
id: EPIC-004
title: "TUI — Kanban Board"
status: todo
priority: high
labels: [tui, ui, ink]
epic: null
depends_on: [EPIC-002]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Build the beautiful Ink-based TUI launched by `task board`. This is the flagship
visual feature — a genuinely stunning, responsive kanban board that developers
will want to screenshot. Dark terminal theme, smooth animations, live updates.

## Child Tasks

- [ ] TASK-0040 — `tui/theme.ts` — colors, icons, borders per actor type (`tui/`)
- [ ] TASK-0041 — `tui/App.tsx` — root Ink component, layout, keybinding router (`tui/`)
- [ ] TASK-0042 — `tui/Board.tsx` — kanban columns with WIP limits (`tui/`)
- [ ] TASK-0043 — `tui/Card.tsx` — task card with colored border, icons, progress (`tui/`)
- [ ] TASK-0044 — `tui/Detail.tsx` — split-right detail pane with comment thread (`tui/`)
- [ ] TASK-0045 — `tui/Activity.tsx` — live activity stream right panel (`tui/`)
- [ ] TASK-0046 — `tui/Timeline.tsx` — Gantt/timeline toggle view (`tui/`)
- [ ] TASK-0047 — `tui/Search.tsx` — live filter/search bar (`tui/`)
- [ ] TASK-0048 — Live polling with chokidar every 2s + animated card transitions (`tui/`)
- [ ] TASK-0049 — Help overlay (? key) and all keybindings (`tui/`)

## Acceptance Criteria

- [ ] All 6 kanban columns rendered with WIP limit indicators
- [ ] Cards show: ID (dim), title (bold), assignee icon, priority border, labels, time
- [ ] Agent cards use robot icon + model name; human cards use person icon
- [ ] Color-coded left border: red=blocked, amber=agent, blue=human, gray=unassigned
- [ ] Live updates animate new cards sliding into columns
- [ ] Activity stream color-coded: amber=agent, blue=human, gray=CI
- [ ] Timeline view shows Gantt bars per session, colored by actor
- [ ] All keybindings (j/k, h/l, Enter, c, a, s, n, /, t, r, ?, q) work
- [ ] Respects NO_COLOR environment variable
