---
id: EPIC-006
title: "Testing Suite"
status: todo
priority: medium
labels: [testing, quality]
epic: null
depends_on: [EPIC-002, EPIC-003, EPIC-004]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Comprehensive test suite covering unit tests for `core/`, integration tests for
the full agent workflow, and TUI snapshot tests.

## Child Tasks

- [ ] TASK-0060 — Test harness setup (vitest or jest + ts-jest) (`testing/`)
- [ ] TASK-0061 — Unit tests: `core/task.ts` schema validation (`testing/`)
- [ ] TASK-0062 — Unit tests: `core/store.ts` CRUD + atomic writes (`testing/`)
- [ ] TASK-0063 — Unit tests: `core/lock.ts` claim race condition (`testing/`)
- [ ] TASK-0064 — Unit tests: `core/time.ts` time tracking computation (`testing/`)
- [ ] TASK-0065 — Integration test: full agent workflow (claim → work → handoff → reclaim) (`testing/`)
- [ ] TASK-0066 — TUI snapshot tests for Card, Board, Detail components (`testing/`)

## Acceptance Criteria

- [ ] `npm test` runs all tests
- [ ] Core unit tests achieve ≥ 90% coverage
- [ ] Integration test simulates two concurrent agents claiming the same task (race safety)
- [ ] TUI snapshot tests catch regressions in layout
