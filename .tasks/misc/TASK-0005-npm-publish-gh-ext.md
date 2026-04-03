---
id: TASK-0005
title: "npm publish config + gh extension scaffold"
status: todo
priority: low
labels: [publishing, github]
epic: EPIC-001
depends_on: [TASK-0003]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Set up npm publish configuration and create the GitHub CLI extension (`gh-task`)
scaffold so `gh task <command>` works as an alias via the GitHub CLI plugin system.

## npm publish config

- `files` array in package.json: `["dist/", "README.md", "SPEC.md"]`
- `publishConfig.access: "public"`
- Verify `npm pack --dry-run` output

## gh extension scaffold

GitHub CLI extensions are shell scripts or binaries named `gh-<ext>`.
Create `gh-task` as a shell shim that calls `task "$@"` after checking it's installed.

## Acceptance Criteria

- [ ] `npm pack` produces clean tarball with dist + docs only
- [ ] `gh extension install .` works from repo root
- [ ] `gh task list` delegates to `task list`
- [ ] Extension README explains installation
