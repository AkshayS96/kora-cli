---
id: TASK-0051
title: "Default .kora.yml template"
status: todo
priority: medium
labels: [config, template]
epic: EPIC-005
depends_on: [TASK-0050]
assigned_to: unassigned
estimate: "30m"
created_at: 2026-04-03T14:00:00Z
---

## Description

Create the default `.kora.yml` template that `task init` writes to the
repo root. Include all fields with comments explaining each one.

## Template Content

The YAML should be annotated with comments:

```yaml
# KORA Configuration
# See SPEC.md for full field reference

version: 1

board:
  name: "My Project"        # Display name in TUI header
  columns:                  # Kanban column order
    - backlog
    - todo
    - in-progress
    - blocked
    - review
    - done
  wip_limits:               # Max tasks per column (0 = unlimited)
    in-progress: 5

git:
  auto_commit: true         # Auto-commit every task change
  commit_prefix: "task:"    # Prefix for all task commits
  branch_aware: true        # Scope board to current branch

agents:
  known:                    # Register known agents for display
    - id: claude-opus-4
      display: "Claude Opus"
      color: amber
    - id: gpt-4o
      display: "GPT-4o"
      color: green
  require_run_id: true      # Require --run-id for agent operations

notifications:
  on_block: []              # Webhooks/scripts to call when task blocked
  on_complete: []           # Webhooks/scripts to call when task done
```

## Acceptance Criteria

- [ ] Valid YAML that passes `ConfigSchema` validation
- [ ] All fields have explanatory comments
- [ ] `task init` writes this template to `.kora.yml`
- [ ] `task init --force` overwrites existing config with this template
