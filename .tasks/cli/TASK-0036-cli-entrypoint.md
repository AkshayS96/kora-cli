---
id: TASK-0036
title: "CLI: src/cli/index.ts — root entrypoint"
status: todo
priority: high
labels: [cli, entrypoint]
epic: EPIC-003
depends_on: [TASK-0020, TASK-0021, TASK-0022, TASK-0023, TASK-0024, TASK-0025, TASK-0026]
assigned_to: unassigned
estimate: "1h"
created_at: 2026-04-03T14:00:00Z
---

## Description

The root CLI entrypoint that wires all commands together using commander.js.
Must have the shebang, global flags, version, and help text.

## Global Flags (inherited by all commands)

```
--agent-id    Agent identity (or KORA_AGENT_ID env)
--run-id      Agent run/session ID (or KORA_RUN_ID env)
--no-commit   Skip git auto-commit for this operation
--json        Machine-readable JSON output
--no-color    Disable colors (also respects NO_COLOR env)
--cwd         Working directory (default: process.cwd())
```

## Acceptance Criteria

- [ ] `#!/usr/bin/env node` shebang on first line
- [ ] Version pulled from `package.json`
- [ ] Global flags available on all subcommands
- [ ] `task --help` shows all commands with short descriptions
- [ ] `task <command> --help` shows command-specific help with examples
- [ ] Unrecognized commands print helpful error with suggestions
