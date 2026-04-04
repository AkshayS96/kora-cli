---
id: TASK-0065
title: "Integration test: full agent workflow"
status: todo
priority: high
labels: [testing, integration, agent-workflow]
epic: EPIC-006
depends_on: [TASK-0062, TASK-0063, TASK-0026, TASK-0030, TASK-0031]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

End-to-end integration test simulating a complete agent workflow in a real
temporary git repository. Tests the full lifecycle: create → claim → work →
handoff → reclaim → complete.

## Test Scenario 1: Happy Path

```
1. task init                          → .tasks/ created
2. task create "Build auth"           → t_abc123 created
3. task list --available --format ids → includes t_abc123
4. task claim t_abc123 --agent-id claude --run-id r1
                                      → CLAIMED, status=in-progress
5. task list --available --format ids → does NOT include t_abc123
6. task comment t_abc123 "Progress"   → comment appended
7. task handoff t_abc123 --summary "Done step 1" --next-steps "Do step 2"
                                      → handoff written, status=todo, unassigned
8. task list --available --format ids → includes t_abc123 again
9. task claim t_abc123 --agent-id gpt-4o --run-id r2
                                      → CLAIMED by new agent
10. task complete t_abc123            → status=done
```

## Test Scenario 2: Race Condition

```
1. Create task t_race
2. Simultaneously: agent-A.claim(t_race) + agent-B.claim(t_race)
3. Exactly one gets CLAIMED (exit 0), one gets CONFLICT (exit 1)
```

## Acceptance Criteria

- [ ] Entire workflow runs against real filesystem + git repo in tmp dir
- [ ] Each step verified with `getTask()` + `listTasks()` assertions
- [ ] Race condition test is deterministic (runs 5 times, always passes)
- [ ] Git commits created at each step (verify with `git log`)
- [ ] Cleanup: tmp dir deleted in `afterAll`
