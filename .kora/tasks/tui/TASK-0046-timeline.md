---
id: TASK-0046
title: "tui/Timeline.tsx — Gantt-style timeline view"
status: todo
priority: medium
labels: [tui, timeline, gantt]
epic: EPIC-004
depends_on: [TASK-0040, TASK-0041]
assigned_to: unassigned
estimate: "4h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Horizontal Gantt-style timeline view, toggled with `t` key. Each row is a
task, X-axis is time. Colored segments represent time tracking sessions,
colored by the actor who worked on them. Shows overlapping agent work clearly.

## Layout

```
TIMELINE — last 7 days                             [t] toggle back to kanban
─────────────────────────────────────────────────────────────────────────────
                   Mon     Tue     Wed     Thu     Fri     Sat     Sun
t_abc  Auth flow  ▓▓▓░░░   ░░▓▓▓▓▓▓░░   ░░░░░░░░░░░░░░░░
t_xyz  API setup  ░░░░▓▓▓   ░░░░░░░░░░   ░░▓▓▓▓░░░░░░░░░
t_def  Tests      ░░░░░░░   ░░░░░░░░░░░░▓▓▓▓░░░░░░░░░░░
```

Legend: ▓ = agent(amber) ▒ = human(blue) ░ = unworked

## Implementation Notes

- X-axis represents user-selectable time range (default: last 7 days)
- Each hour = proportional cell width based on terminal width
- Multiple sessions on same task shown consecutively
- Color of segment = actor type who ran the session
- Hover (arrow navigation) shows session details at bottom

## Keybindings in Timeline View

- `j/k` — navigate rows (tasks)
- `h/l` — scroll time axis left/right
- `[` / `]` — zoom out/in (change time range)
- `Enter` — open task detail pane for selected task
- `t` — toggle back to kanban view

## Acceptance Criteria

- [ ] Time axis correctly calculated from `time_tracking.sessions`
- [ ] Sessions colored by actor type
- [ ] Tasks ordered by `created_at` descending
- [ ] Empty sessions (no time tracked) shown as dim row
- [ ] Overlapping agent work visible (multiple tasks with overlapping times)
- [ ] Navigate with `j/k`, scroll with `h/l`
