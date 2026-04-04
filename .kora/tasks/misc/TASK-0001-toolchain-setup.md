---
id: TASK-0001
title: "Toolchain & package.json setup"
status: todo
priority: critical
labels: [setup, npm]
epic: EPIC-001
depends_on: []
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Rewrite `package.json` to match the full KORA spec. Add all required
dependencies and configure the `task` binary entrypoint.

## Required Dependencies

### Runtime
- `commander` — CLI framework
- `chalk` + `gradient-string` — colors
- `ink` + `react` — TUI
- `simple-git` — git operations
- `zod` — schema validation
- `gray-matter` — YAML frontmatter
- `nanoid` — ID generation
- `date-fns` — time utilities
- `chokidar` — file watching
- `js-yaml` — YAML serialization

### Dev
- `typescript`, `@types/node`, `@types/react`
- `vitest` or `jest` + `ts-jest`
- `tsx` — ts-node replacement for development

## Acceptance Criteria

- [ ] `package.json` has `"bin": { "task": "./dist/cli/index.js" }`
- [ ] `npm install` completes with zero peer dependency warnings
- [ ] `npm run dev` runs via `tsx src/cli/index.ts`
- [ ] `npm run build` compiles to `dist/`
