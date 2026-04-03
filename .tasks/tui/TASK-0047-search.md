---
id: TASK-0047
title: "tui/Search.tsx — live filter/search bar"
status: todo
priority: medium
labels: [tui, search, filter]
epic: EPIC-004
depends_on: [TASK-0041]
assigned_to: unassigned
estimate: "1.5h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Live search/filter bar activated with `/`. Filters cards across all columns
as the user types. Supports quick filters via prefix syntax.

## Filter Syntax

```
> @alice          → tasks assigned to alice
> agent:          → tasks assigned to any agent
> #backend        → tasks with label "backend"  
> p:high          → tasks with high priority
> blocked         → shorthand for status:blocked
> t_abc           → find specific task by ID prefix
> auth flow       → full-text search on title+description
```

## Behavior

- `/` key activates search bar (bottom of screen or above board)
- Text box with `ink-text-input`
- Live filter applied to board as user types (no Enter needed)
- `Escape` clears filter and closes search bar
- Active filter shown in status bar: `Filter: @alice`
- Filtered-out cards are hidden (columns reflow)

## Acceptance Criteria

- [ ] Filter applied within 16ms (one frame) of keystroke
- [ ] `Escape` clears filter and restores full board
- [ ] Prefix syntax (`@`, `#`, `p:`, `agent:`) parsed correctly
- [ ] Status bar shows active filter summary
- [ ] Non-matching columns collapse to empty state (not hidden entirely)
