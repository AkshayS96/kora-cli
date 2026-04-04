---
id: TASK-0011
title: "core/ids.ts — nanoid task ID generator"
status: todo
priority: high
labels: [core, ids]
epic: EPIC-002
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "30m"
created_at: 2026-04-03T14:00:00Z
---

## Description

Implement ID generation for tasks and comments using nanoid. Task IDs use the
format `t_<10chars>` (e.g., `t_k2mxp9af`). Comment IDs use `c_<10chars>`.

## Implementation

```typescript
import { nanoid } from 'nanoid'

export const generateTaskId = (): string => `t_${nanoid(10)}`
export const generateCommentId = (): string => `c_${nanoid(10)}`
```

## Acceptance Criteria

- [ ] IDs are URL-safe alphanumeric (nanoid default alphabet)
- [ ] Task IDs always start with `t_`
- [ ] Comment IDs always start with `c_`
- [ ] No collisions in 10,000 generated IDs (probabilistic test)
