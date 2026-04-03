---
id: TASK-0071
title: "SPEC.md — task file schema reference"
status: todo
priority: medium
labels: [docs, spec, schema]
epic: EPIC-007
depends_on: [TASK-0010]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Write `SPEC.md` as the canonical schema reference document. Every field in
the task YAML format documented with type, optionality, description, and example.

## Sections

1. **Task File Location** — naming convention, subfolder strategy
2. **Full Schema Reference** — every field as a table: name | type | required | description
3. **Status Lifecycle** — FSM diagram (ASCII art) showing valid transitions
4. **Actor Types** — human vs agent vs CI, how to set `created_by` and `assigned_to`
5. **Comment Types** — all 5 types with when to use each
6. **Context Handoff** — purpose, when to write, full field reference
7. **Time Tracking** — session model, how `total_seconds` is computed
8. **Metadata** — arbitrary key-value usage for agents
9. **Example Task File** — full annotated YAML example

## Acceptance Criteria

- [ ] Every field from the Zod schema has an entry
- [ ] Status FSM diagram is accurate
- [ ] Example YAML in SPEC.md passes `TaskSchema.parse()` in tests
- [ ] SPEC.md formatted for GitHub rendering
