---
id: TASK-0044
title: "tui/Detail.tsx — split-right task detail pane"
status: todo
priority: high
labels: [tui, detail, pane]
epic: EPIC-004
depends_on: [TASK-0043, TASK-0040]
assigned_to: unassigned
estimate: "4h"
created_at: 2026-04-03T14:00:00Z
---

## Description

The task detail pane that splits the right side of the board when Enter is
pressed on a card. Shows full task metadata, scrollable comment thread, context
handoff block, time tracking timeline, and dependency graph.

## Pane Sections

### 1. Header Section

```
╔══ t_k2mxp9af — Implement auth flow ═══════════════╗
║  Status: ● IN-PROGRESS  Priority: ▲ HIGH           ║
║  Assigned: ⬡ claude-opus-4  (claimed 23m ago)      ║
║  Created: 2 days ago by ◉ @alice                   ║
║  Due: Tomorrow  |  Estimate: 2h  |  Spent: 45m     ║
╚════════════════════════════════════════════════════╝
```

### 2. Labels + Depends

```
Labels: [backend] [auth] [critical-path]
Depends on: t_xyz1 ✅ done  |  t_abc2 🟡 in-progress
```

### 3. Context Handoff Block (if present)

```
╭─ 🤝 Handoff by claude-opus-4 (23m ago) ──────────╮
│  Progress: 45%                                     │
│  Done: Implemented JWT token generation...         │
│  Next: Add refresh token endpoint...               │
│  Files: src/auth.ts, src/middleware/jwt.ts         │
╰────────────────────────────────────────────────────╯
```

### 4. Time Tracking

Visual bar showing sessions colored by actor.

### 5. Comment Thread

```
◉ @alice  |  2h ago  |  💬 comment
  Looks good, but we need to handle token expiry...

⬡ claude-opus-4  |  23m ago  |  🤝 handoff
  Completed token generation. Next: refresh endpoint.
```

## Acceptance Criteria

- [ ] Scrollable comment thread (j/k to navigate when pane is focused)
- [ ] Handoff block rendered in distinct box with different background
- [ ] Comment types have distinct icons and colors
- [ ] Dependency list shows linked task status as colored badges
- [ ] `Escape` closes pane, returns focus to board
- [ ] Pane width is ~40% of terminal width
