---
id: TASK-0015
title: "core/time.ts — time tracking helpers"
status: todo
priority: medium
labels: [core, time-tracking]
epic: EPIC-002
depends_on: [TASK-0010]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Implement time tracking helpers that manage session start/pause/resume/complete
and compute `total_seconds` from the sessions array. Also includes relative
timestamp formatting ("3m ago", "2h ago").

## API to Implement

```typescript
export interface TimeTracker {
  startSession(tracking: TimeTracking, actor: string): TimeTracking
  pauseSession(tracking: TimeTracking, actor: string): TimeTracking
  completeSession(tracking: TimeTracking, actor: string): TimeTracking
  computeTotalSeconds(sessions: Session[]): number
  
  // Formatting
  formatRelative(iso: string): string           // "3m ago"
  formatDuration(seconds: number): string       // "2h 15m"
  parseEstimate(estimate: string): number       // "2h" -> 7200
}
```

## Session Logic

- `startSession`: Sets `started_at` if null, pushes new session `{started: now, actor}`
- `pauseSession`: Sets `paused_at`, closes last open session with `ended: now`
- `completeSession`: Closes session, sets `completed_at`, recomputes `total_seconds`
- `computeTotalSeconds`: Sums `(ended - started)` across all complete sessions

## Acceptance Criteria

- [ ] Sessions with no `ended` are treated as still open (in progress)
- [ ] `formatRelative` uses date-fns `formatDistanceToNow`
- [ ] `parseEstimate` handles: `30m`, `2h`, `1.5h`, `3d` (days = 8h)
- [ ] All times stored as UTC ISO8601 strings
- [ ] Recomputes `total_seconds` after every pause/complete
