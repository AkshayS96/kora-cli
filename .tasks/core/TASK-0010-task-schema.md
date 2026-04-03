---
id: TASK-0010
title: "core/task.ts — Zod schema + TypeScript types"
status: todo
priority: critical
labels: [core, schema, zod]
epic: EPIC-002
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Define the complete Zod schema and TypeScript types for the Task entity.
This is the single source of truth for all data shapes across the system.

## Schema Sections to Implement

- `StatusEnum` — `backlog | todo | in-progress | blocked | review | done | cancelled`
- `PriorityEnum` — `low | medium | high | critical`
- `ActorSchema` — `{ type, id, run? }`
- `AssigneeSchema` — `{ type, id, run?, claimed_at? }`
- `CommentSchema` — full comment with author, body, type
- `TimeTrackingSchema` — sessions array, computed `total_seconds`
- `ContextHandoffSchema` — full handoff block
- `TaskSchema` — root schema combining all above

## TypeScript Exports

```typescript
export type Status = z.infer<typeof StatusEnum>
export type Priority = z.infer<typeof PriorityEnum>
export type Task = z.infer<typeof TaskSchema>
export type Comment = z.infer<typeof CommentSchema>
export type ContextHandoff = z.infer<typeof ContextHandoffSchema>
```

## Acceptance Criteria

- [ ] All spec fields present with correct types and optionality
- [ ] ISO8601 dates validated with `z.string().datetime()`
- [ ] Zod `.parse()` throws descriptive errors on invalid input
- [ ] `metadata` is `z.record(z.unknown())` for arbitrary agent data
- [ ] All enums exported as `const` for use in CLI flags
