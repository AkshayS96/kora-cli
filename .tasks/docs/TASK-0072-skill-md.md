---
id: TASK-0072
title: "Update SKILL.md — align to new CLI command set"
status: todo
priority: medium
labels: [docs, skill, agents]
epic: EPIC-007
depends_on: [TASK-0036]
assigned_to: unassigned
estimate: "1h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Rewrite `SKILL.md` to match the new KORA command set. The existing
SKILL.md uses `tasks claim --by` syntax which will change. Update the
agent workflow to use the new `--agent-id`, `--run-id` flags and full
workflow including handoff and watch mode.

## New Workflow Sections

1. **Discovery** — `task list --available --json`
2. **Research** — `task show {id} --format json`
3. **Claiming** — `task claim {id} --agent-id {id} --run-id {rid}`
4. **Working** — `task comment {id} "progress update"`
5. **Completion** — `task complete {id}` OR `task handoff {id} --summary ...`
6. **Blocking** — `task block {id} --reason "..."`
7. **Watch mode** — for orchestrator agents

## Acceptance Criteria

- [ ] All command examples use new syntax
- [ ] Env var setup documented: `KORA_AGENT_ID`, `KORA_RUN_ID`
- [ ] Exit code handling documented (especially claim CONFLICT)
- [ ] Handoff workflow section added
