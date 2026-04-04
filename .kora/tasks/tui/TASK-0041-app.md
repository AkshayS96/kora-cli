---
id: TASK-0041
title: "tui/App.tsx — root Ink component, layout, keybinding router"
status: todo
priority: high
labels: [tui, ink, layout]
epic: EPIC-004
depends_on: [TASK-0040, TASK-0012]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Root Ink component that manages overall TUI layout, state, view switching
(kanban vs timeline), and global keybinding dispatch. Launched by `task board`.

## Layout Structure

```
┌─ Header Bar ──────────────────────────────────────────────────┐
│  repo: my-project  branch: main  tasks: 42  agents: 2 active  │
├─ Search Bar ──────────────────────────────────────────────────┤
│  🔍 Filter: _______________                                    │
├─ Board (Kanban / Timeline) ────────────────────┬─ Activity ──-┤
│                                                │  stream       │
│  Columns or Gantt                              │  panel        │
│                                                │  (toggleable) │
├─ Status Bar ──────────────────────────────────────────────────┤
│  [j/k] Navigate  [Enter] Open  [?] Help     t_abc | 2s ago   │
└───────────────────────────────────────────────────────────────┘
```

## State to Manage

```typescript
type AppState = {
  view: 'kanban' | 'timeline'
  tasks: Task[]
  selectedColumn: number
  selectedCard: number
  activePane: 'board' | 'detail' | 'search' | 'new-task'
  showActivity: boolean
  showHelp: boolean
  searchQuery: string
  filter: TaskFilter
}
```

## Keybindings to Route

- `j/k` or arrows → card navigation
- `h/l` → column switch
- `Enter` → open detail pane
- `Escape` → close detail/search pane
- `t` → toggle timeline view
- `r` → refresh tasks from disk
- `/` → activate search
- `n` → new task inline form
- `q` → quit
- `?` → toggle help overlay

## Acceptance Criteria

- [ ] Live data loaded from `core/store.ts` on mount
- [ ] `chokidar` watch active, re-renders on file changes
- [ ] Search filters applied reactively as user types
- [ ] Keybindings work in both kanban and timeline views
- [ ] Terminal resize handled gracefully (uses `ink-use-stdout-dimensions`)
