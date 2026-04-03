---
id: EPIC-007
title: "Documentation"
status: todo
priority: low
labels: [docs]
epic: null
depends_on: [EPIC-003, EPIC-004]
assigned_to: unassigned
created_at: 2026-04-03T14:00:00Z
---

## Description

Full documentation suite: README.md with quickstart, CLI reference, agent
integration guide, and SPEC.md schema reference. Update SKILL.md to match
the new command set.

## Child Tasks

- [ ] TASK-0070 — `README.md` — full usage docs + agent integration guide (`docs/`)
- [ ] TASK-0071 — `SPEC.md` — task file schema reference (`docs/`)
- [ ] TASK-0072 — Update `SKILL.md` — align workflow to new CLI commands (`docs/`)
- [ ] TASK-0073 — `.tasks/README.md` — explains task format for contributors + agents (`docs/`)

## Acceptance Criteria

- [ ] README has quickstart (install → init → create → claim → complete)
- [ ] Agent integration section shows env var setup and workflow pattern
- [ ] SPEC.md has every field in the task schema with types and examples
- [ ] SKILL.md uses correct new command syntax
