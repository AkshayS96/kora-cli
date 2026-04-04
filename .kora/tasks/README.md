# .tasks — KORA Task Board

This directory contains all tasks for the KORA project, organized by domain.

## Folder Structure

| Folder | Purpose |
|--------|---------|
| `epics/` | High-level epic tasks that group related work. Each epic links to its child tasks. |
| `core/` | Core library tasks: schema, store, git, lock, time, IDs |
| `cli/` | CLI command implementation tasks (one per command) |
| `tui/` | TUI component tasks: Board, Card, Detail, Activity, Timeline |
| `config/` | Configuration loading, validation, `.kora.yml` schema |
| `testing/` | Unit tests, integration tests, TUI snapshot tests |
| `docs/` | README, SPEC.md, agent integration guide |
| `misc/` | Project setup, toolchain, publishing, CI |

## Task File Format

Each task is a YAML frontmatter Markdown file:

```yaml
---
id: TASK-XXXX
title: "Task title"
status: todo          # backlog | todo | in-progress | blocked | review | done | cancelled
priority: medium      # low | medium | high | critical
labels: [label1]
estimate: "2h"
epic: EPIC-001        # parent epic ID
depends_on: []        # blocking task IDs
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---
## Description
...

## Acceptance Criteria
- [ ] ...
```

## Naming Convention

- Epics: `EPIC-NNN-slug.md`
- Tasks: `TASK-XXXX-slug.md`
- IDs are unique across all folders.
