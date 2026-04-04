---
id: TASK-0030
title: 'CLI: task handoff command'
status: in-progress
priority: critical
labels:
  - cli
  - handoff
  - agent
estimate: 2.5h
created_at: '2026-04-03T14:00:00.000Z'
updated_at: '2026-04-03T15:16:51.667Z'
created_by:
  type: human
  id: legacy
assigned_to:
  type: human
  id: Akshay Solanki
depends_on:
  - TASK-0012
  - TASK-0013
  - TASK-0015
time_tracking:
  started_at: null
  paused_at: null
  completed_at: null
  sessions: []
  total_seconds: 0
comments:
  - id: xcrmppw
    at: '2026-04-03T15:16:51.663Z'
    type: comment
    author:
      type: human
      id: akshaysolanki
    body: This is akshay solanki work
metadata: {}
---
## Description

Write a context handoff block, releasing the task for the next agent or human
to pick up. Critical for multi-agent workflows. Sets status to `todo` or
`blocked`, clears assignment, and writes the full `context_handoff` block.

## Usage

```
task handoff [id]
  --summary      What was done (required)
  --progress     Progress percentage 0-100
  --next-steps   What the next agent/human should do (required)
  --files        Files touched (repeatable): --files src/auth.ts
  --blocked-on   What is blocking (optional, sets status to blocked)
  --partial      Partial output snippet (piped or string)
  --agent-id     Required for agents
  --run-id       Required for agents
  --no-commit
```

## Behavior

1. Writes `context_handoff` block with all provided data
2. Sets `status: blocked` if `--blocked-on` provided, else `todo`
3. Clears `assigned_to` → `unassigned`
4. Pauses time tracking session
5. Appends `handoff` type comment to thread with summary
6. Commits all changes

## Output Comment Body Format

```
🤝 Handoff by claude-opus-4 (run_xyz)
Progress: 45%
Done: {summary}
Next: {next-steps}
Files: src/auth.ts, src/types.ts
```

## Acceptance Criteria

- [ ] `context_handoff` block written with `written_at` and `written_by`
- [ ] Task is released (unassigned) after handoff
- [ ] Handoff comment type is `handoff` (special rendering in TUI)
- [ ] `--blocked-on` sets status to `blocked`, else `todo`
- [ ] Time tracking session closed (paused)
