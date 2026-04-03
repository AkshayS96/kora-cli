---
id: TASK-0066
title: "TUI snapshot tests for Card, Board, Detail"
status: todo
priority: low
labels: [testing, tui, snapshots]
epic: EPIC-006
depends_on: [TASK-0060, TASK-0043, TASK-0042, TASK-0044]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Ink snapshot tests using `ink-testing-library` to capture and verify the
rendered output of TUI components. Prevents visual regressions.

## Components to Snapshot

- `Card.tsx`: agent card, human card, blocked card, unassigned card
- `Board.tsx`: board with mock tasks in all 6 columns
- `Detail.tsx`: detail pane with handoff block and comment thread

## Tooling

```
npm install --save-dev ink-testing-library
```

## Snapshot Strategy

Use `render()` from `ink-testing-library`, capture `lastFrame()`, and
compare to stored snapshots. Update snapshots with `--update-snapshots`.

## Acceptance Criteria

- [ ] `npm test` includes snapshot tests
- [ ] Snapshots stored in `__snapshots__/` alongside test files
- [ ] Failed snapshot shows clear diff in terminal
- [ ] Snapshots updated when intentional design changes are made
