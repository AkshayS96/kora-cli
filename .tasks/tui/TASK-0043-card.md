---
id: TASK-0043
title: "tui/Card.tsx — task card with colored border, icons, progress"
status: todo
priority: high
labels: [tui, card, design]
epic: EPIC-004
depends_on: [TASK-0040]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

The individual task card rendered inside each kanban column. This is the
primary visual element of the TUI — it must look genuinely beautiful and
pack information densely without feeling cluttered.

## Card Layout

```
▌ t_abc123                               ◉ @alice
▌ Implement authentication flow          🔴 high
▌ [backend] [auth]                       ◷ 2h 15m
▌ ████████░░ 80%
```

- Left colored border: red=blocked, amber=agent, blue=human, gray=unassigned
- Row 1: ID (dim gray) + assignee icon + name (right-aligned)
- Row 2: Title (bold white) + priority indicator (right-aligned)
- Row 3: Labels as `[pill]` style, colored by label hash
- Row 4: Time spent + progress bar (only if `progress_pct` set)

## Selection State

Selected card gets:
- Brighter left border (full brightness)
- Background highlight: slightly lighter surface color
- Arrow indicator at left edge

## Acceptance Criteria

- [ ] Agent assignees show `⬡ claude-opus-4` with amber color
- [ ] Human assignees show `◉ @alice` with blue color
- [ ] Unassigned shows `○ unassigned` in dim gray
- [ ] Priority border: critical=red, high=amber, medium=blue, low=gray
- [ ] Blocked tasks: entire card border in red
- [ ] Progress bar uses Unicode block characters: `████░░░░`
- [ ] Cards truncate long titles with `…` rather than wrapping
- [ ] Subtask count shown if task has children: `↳ 3 subtasks`
