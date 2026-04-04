---
id: TASK-0062
title: "Unit tests: core/store.ts CRUD + atomic writes"
status: todo
priority: high
labels: [testing, unit, store]
epic: EPIC-006
depends_on: [TASK-0060, TASK-0012]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Unit tests for the task store. Uses a real temporary filesystem (no mocks)
to validate atomic write behavior, subdirectory scanning, and filtering.

## Test Cases

- `createTask` writes valid YAML file in correct location
- `getTask` reads and parses task correctly
- `listTasks()` returns all tasks across subdirectories
- `listTasks({ status: 'todo' })` filters correctly
- `listTasks({ available: true })` excludes assigned + blocked tasks
- Atomic write: interrupt mid-write doesn't corrupt file (test `.tmp` pattern)
- `appendComment` adds to comments array without removing existing
- `updateTask` updates `updated_at` automatically
- Non-existent task returns `null` from `getTask`
- Schema validation on read: corrupt YAML throws descriptive error

## Acceptance Criteria

- [ ] Each test uses fresh `tmp` directory
- [ ] Atomic write tested by checking no `.tmp` files remain after crash simulation
- [ ] All filter combinations tested
- [ ] Tests run < 2s total
