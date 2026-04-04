---
id: TASK-0014
title: "core/lock.ts — optimistic locking for claim"
status: todo
priority: critical
labels: [core, locking, concurrency]
epic: EPIC-002
depends_on: [TASK-0012]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Implement race-safe optimistic locking for the `task claim` command.
Multiple agents may try to claim the same task simultaneously — this module
must guarantee only one succeeds.

## Lock File Location

`.tasks/.locks/{taskId}.lock`

## Lock File Content

```json
{
  "agentId": "claude-opus-4",
  "runId": "run_abc123",
  "lockedAt": "2026-04-03T14:00:00Z",
  "expiresAt": "2026-04-03T14:00:30Z"
}
```

## Claim Protocol (from spec)

1. Write `.tasks/.locks/{id}.lock` with agent ID + timestamp
2. Git pull + read current task file
3. If `assigned_to` is different agent → `CONFLICT` → exit 1
4. If not claimed → update file, delete lock, git commit

## API

```typescript
export interface LockManager {
  acquireLock(taskId: string, agentId: string, runId: string): Promise<LockResult>
  releaseLock(taskId: string): Promise<void>
  clearStaleLocks(): Promise<number>  // returns count cleared
  isLocked(taskId: string): Promise<{ locked: boolean; by?: string }>
}

export type LockResult =
  | { success: true }
  | { success: false; conflict: true; claimedBy: string }
```

## Acceptance Criteria

- [ ] Lock files auto-expire after 30 seconds (TTL)
- [ ] `clearStaleLocks()` removes any lock older than 30s
- [ ] On CONFLICT: exits with code 1, prints `CONFLICT: already claimed by {x}`
- [ ] On success: prints `CLAIMED` to stdout
- [ ] Lock files are in `.gitignore`
- [ ] `.tasks/.locks/` created if missing
