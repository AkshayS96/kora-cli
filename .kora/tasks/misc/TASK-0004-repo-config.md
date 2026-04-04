---
id: TASK-0004
title: ".gitignore, .kora.yml skeleton, .tasks/.gitkeep"
status: todo
priority: medium
labels: [setup, config]
epic: EPIC-001
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "30m"
created_at: 2026-04-03T14:00:00Z
---

## Description

Bootstrap repository config files: `.gitignore` (ignoring lock files, dist, node_modules),
default `.kora.yml`, and `.tasks/.gitkeep` to track the empty tasks directory.

## .gitignore additions

```
node_modules/
dist/
.tasks/.locks/
*.lock
.env
```

## Default .kora.yml structure

All fields from the spec with sensible defaults. See EPIC-005 for full schema.

## Acceptance Criteria

- [ ] `.tasks/.locks/` is gitignored
- [ ] `.tasks/.gitkeep` committed so dir is tracked
- [ ] `.kora.yml` is valid YAML with all top-level keys
- [ ] `task init` generates `.kora.yml` if missing
