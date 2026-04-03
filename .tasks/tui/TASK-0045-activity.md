---
id: TASK-0045
title: "tui/Activity.tsx — live activity stream panel"
status: todo
priority: medium
labels: [tui, activity, live]
epic: EPIC-004
depends_on: [TASK-0040, TASK-0013]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Right-side panel showing a live tail of recent task changes pulled from git
commits + file watch events. Color-coded by actor type. Toggleable with a
keybinding. Should feel alive and dynamic.

## Event Row Format

```
2m  ⬡  t_abc  status → done         [claude-opus-4]
5m  ◉  t_xyz  comment added          [@alice]
8m  ⬡  t_def  claimed               [gpt-4o]
1h  ⚙  t_ghi  created by CI         [github-actions]
```

- Timestamp (relative, left-padded, dim)
- Actor icon: ⬡=agent(amber), ◉=human(blue), ⚙=CI(gray)
- Task ID (dim cyan, clickable → opens detail)
- Action description
- Actor name in brackets

## Behavior

- Shows last 20 events, scrollable
- New events flash briefly (bright → normal) as they arrive
- Events sourced from:
  1. Recent git commits with `task:` prefix (historical)
  2. `chokidar` file watches (live, real-time)
- Toggle panel with `a` key (or configurable)

## Acceptance Criteria

- [ ] Amber color for agent events, blue for human, gray for CI
- [ ] Flash animation on new event (250ms bright, then dim to normal)
- [ ] Panel toggles on/off without layout shifting too much
- [ ] Sourced from both git commits (history) and file watch (live)
- [ ] Panel shows "No recent activity" when empty
