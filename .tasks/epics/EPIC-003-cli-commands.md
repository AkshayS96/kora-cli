---
id: EPIC-003
title: "CLI Commands"
status: todo
priority: high
labels: [cli]
epic: null
depends_on: [EPIC-002]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Implement all 16 CLI commands under `src/cli/commands/`. Every command auto-commits
changes to git, supports `--json` for machine-readable output, and `--no-commit`
for batching. Agents use `--agent-id` and `--run-id` flags.

## Child Tasks

| Task ID | Command | File |
|---------|---------|------|
| TASK-0020 | `task init` | `cli/commands/init.ts` |
| TASK-0021 | `task create` | `cli/commands/create.ts` |
| TASK-0022 | `task list` | `cli/commands/list.ts` |
| TASK-0023 | `task show` | `cli/commands/show.ts` |
| TASK-0024 | `task update` | `cli/commands/update.ts` |
| TASK-0025 | `task assign` | `cli/commands/assign.ts` |
| TASK-0026 | `task claim` | `cli/commands/claim.ts` |
| TASK-0027 | `task comment` | `cli/commands/comment.ts` |
| TASK-0028 | `task block` | `cli/commands/block.ts` |
| TASK-0029 | `task unblock` | `cli/commands/unblock.ts` |
| TASK-0030 | `task handoff` | `cli/commands/handoff.ts` |
| TASK-0031 | `task complete` | `cli/commands/complete.ts` |
| TASK-0032 | `task cancel` | `cli/commands/cancel.ts` |
| TASK-0033 | `task watch` | `cli/commands/watch.ts` |
| TASK-0034 | `task stats` | `cli/commands/stats.ts` |
| TASK-0035 | `task export` | `cli/commands/export.ts` |
| TASK-0036 | `src/cli/index.ts` root entrypoint | `cli/index.ts` |

## Acceptance Criteria

- [ ] All commands have `--help` with usage examples
- [ ] `--json` flag outputs clean JSON, errors to stderr, exit code 1 on error
- [ ] `task claim` exits with code 1 and prints CONFLICT on race condition
- [ ] `task watch` streams newline-delimited JSON events
- [ ] `task list --available` filters correctly for agents
