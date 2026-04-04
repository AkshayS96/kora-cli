---
id: TASK-0048
title: "TUI: Live polling + animated card transitions"
status: todo
priority: medium
labels: [tui, animation, live-updates]
epic: EPIC-004
depends_on: [TASK-0041, TASK-0042, TASK-0043]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Set up chokidar-based file watching in the TUI for live board updates.
When a task file changes, the board should re-render with a brief animation
highlighting the changed card. Activity stream flashes on new events.

## Implementation

- `chokidar.watch('.tasks/**/*.yml', { ignored: '.tasks/.locks/**' })`
- Poll interval: 2 seconds (fallback for NFS/cloud filesystems)
- On file change:
  1. Parse changed file → get task ID
  2. Update task in React state (optimistic)
  3. Mark task as `newly-updated` for 1 animation cycle
  4. Emit event to Activity stream
- Cards marked `newly-updated` get a brief border pulse animation (Ink `useEffect` + setTimeout)

## Animation Ideas (Ink-compatible)

- New card: render with dim color, brighten over 3 re-renders (300ms total)
- Status change: border color flashes to white then settles to new status color
- Activity stream: new row renders bold, fades to normal after 1s

## Acceptance Criteria

- [ ] Board updates within 2s of file change
- [ ] Changed card visually highlights for ~500ms
- [ ] Activity stream flashes on new events
- [ ] Polling fallback enabled for cloud filesystems (chokidar `usePolling`)
- [ ] No memory leaks: watchers cleaned up on unmount/quit
