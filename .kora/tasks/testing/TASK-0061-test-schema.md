---
id: TASK-0061
title: "Unit tests: core/task.ts schema validation"
status: todo
priority: medium
labels: [testing, unit, schema]
epic: EPIC-006
depends_on: [TASK-0060, TASK-0010]
assigned_to: unassigned
estimate: "1.5h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Unit tests for the Zod schema in `core/task.ts`. Test all enum values,
required vs optional fields, datetime validation, and nested schema shapes.

## Test Cases

- Valid task passes schema
- Missing required fields throws with correct path
- Invalid status value throws
- Invalid priority value throws
- `metadata` accepts arbitrary key-value pairs
- DateTime fields reject non-ISO8601 strings
- `depends_on` defaults to empty array
- `comments` append-only array validates correctly
- `context_handoff` optional block validates when present

## Acceptance Criteria

- [ ] 100% of schema fields have at least one positive test
- [ ] All invalid inputs have corresponding negative tests
- [ ] Error messages from Zod are human-readable in tests
