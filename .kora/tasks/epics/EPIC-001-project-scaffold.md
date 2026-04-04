---
id: EPIC-001
title: "Project Scaffold & Toolchain"
status: todo
priority: critical
labels: [setup, infrastructure]
epic: null
depends_on: []
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Bootstrap the full KORA project: TypeScript config, package.json with all
dependencies, directory structure, build pipeline, and npm bin entrypoint.
This epic must be completed before any other epic can begin.

## Child Tasks

- [ ] TASK-0001 — Toolchain & package.json setup (`misc/`)
- [ ] TASK-0002 — TypeScript & tsconfig setup (`misc/`)
- [ ] TASK-0003 — Build pipeline & dist output (`misc/`)
- [ ] TASK-0004 — .gitignore, .kora.yml skeleton, .tasks/.gitkeep (`misc/`)
- [ ] TASK-0005 — npm publish config + gh extension scaffold (`misc/`)

## Acceptance Criteria

- [ ] `npm run build` succeeds with zero errors
- [ ] `task --help` prints top-level help
- [ ] `task init` creates `.tasks/` and `.kora.yml`
- [ ] Package can be linked locally with `npm link`
