---
id: TASK-0049
title: "TUI: Help overlay and all keybindings"
status: todo
priority: low
labels: [tui, help, ux]
epic: EPIC-004
depends_on: [TASK-0041]
assigned_to: unassigned
estimate: "1.5h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Help overlay rendered when `?` is pressed. Also implements the `c`, `a`, `s`, `n`
action keybindings for comment/assign/status-change/new-task directly from the board.

## Help Overlay Content

```
╔══════════════ KORA — Keybindings ════════════════╗
║  Navigation                                            ║
║    j/k  ↑↓   Navigate cards          h/l  ←→  Columns  ║
║    Enter       Open task detail       Esc    Close pane ║
║  Actions                                               ║
║    c           Comment on task        a      Assign     ║
║    s           Change status          n      New task   ║
║  View                                                  ║
║    /           Search/filter          t      Timeline   ║
║    r           Refresh                a      Activity  ║
║  Other                                                 ║
║    ?           This help             q       Quit       ║
╚════════════════════════════════════════════════════════╝
```

## Inline Action Keybindings

- `c` → prompt for comment body inline (text input at bottom)
- `a` → prompt for assignee (text input)
- `s` → cycle status or show status picker
- `n` → open new task form (title, priority, folder selection)

## Acceptance Criteria

- [ ] `?` toggles overlay on/off (any key closes it)
- [ ] Inline `s` shows status cycle with current status highlighted
- [ ] Inline `n` form collects title + priority + folder, creates task via store
- [ ] All inline inputs dismissed on Escape
- [ ] Status bar always shows a subset of key bindings
