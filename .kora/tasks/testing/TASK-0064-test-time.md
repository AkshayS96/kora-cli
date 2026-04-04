---
id: TASK-0064
title: "Unit tests: core/time.ts time tracking computation"
status: todo
priority: medium
labels: [testing, unit, time]
epic: EPIC-006
depends_on: [TASK-0060, TASK-0015]
assigned_to: unassigned
estimate: "1.5h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Unit tests for time tracking helpers. Focus on session computation, estimate
parsing, and relative time formatting.

## Test Cases

- `startSession`: sets `started_at`, opens first session
- `pauseSession`: closes session with `ended`, computes partial total
- `completeSession`: closes session + sets `completed_at` + final `total_seconds`
- `computeTotalSeconds`: sums complete sessions correctly, ignores open sessions
- `parseEstimate("2h")` → 7200
- `parseEstimate("30m")` → 1800
- `parseEstimate("1.5h")` → 5400
- `parseEstimate("3d")` → 86400 (3 * 8h)
- `formatDuration(7200)` → "2h"
- `formatDuration(5400)` → "1h 30m"
- `formatRelative` returns "just now" for < 1m, "3m ago" for 3 minutes

## Acceptance Criteria

- [ ] All parse/format round-trips are correct
- [ ] Open sessions (no `ended`) not counted in `computeTotalSeconds`
- [ ] Multiple sessions across days computed correctly
