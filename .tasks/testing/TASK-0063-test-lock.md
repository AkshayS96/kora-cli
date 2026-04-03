---
id: TASK-0063
title: "Unit tests: core/lock.ts claim race condition"
status: todo
priority: high
labels: [testing, unit, locking, concurrency]
epic: EPIC-006
depends_on: [TASK-0060, TASK-0014]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Unit tests for optimistic locking. Most critical test: simulate two agents
racing to claim the same task and verify exactly one wins.

## Test Cases

- Acquire lock: lock file created with correct content
- Release lock: lock file deleted
- Stale lock cleared: lock older than 30s removed by `clearStaleLocks()`
- Active lock not cleared: fresh lock (< 30s) preserved
- Race condition: two `acquireLock()` calls → one succeeds, one gets CONFLICT
- Lock content: correct agentId, runId, lockedAt, expiresAt
- `isLocked(id)`: returns correct state when locked/unlocked

## Race Condition Test Strategy

Use `Promise.all([agent1.acquireLock(), agent2.acquireLock()])` and assert
that exactly one resolves with `success: true` and one with `conflict: true`.

## Acceptance Criteria

- [ ] Race condition test runs 10 times concurrently without flakiness
- [ ] Stale lock TTL is exactly 30 seconds
- [ ] Lock files are in `.tasks/.locks/` (not `.tasks/` root)
- [ ] CONFLICT result includes the competing agent ID
