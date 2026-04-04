---
id: TASK-0070
title: "README.md — full usage docs + agent integration guide"
status: todo
priority: medium
labels: [docs, readme]
epic: EPIC-007
depends_on: [TASK-0036]
assigned_to: unassigned
estimate: "3h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Write the full `README.md` at the project root. This is the primary documentation
for both human operators and AI agents integrating with KORA.

## Sections to Include

1. **Hero** — name, tagline, badges (npm version, license)
2. **What is KORA?** — brief description, key differentiators
3. **Installation** — npm, gh extension
4. **Quick Start** — 5 commands from zero to first task
5. **CLI Reference** — every command with flags and examples
6. **Agent Integration Guide**
   - Environment variables
   - Agent workflow pattern (discover → claim → work → handoff)
   - Watch mode for orchestrators
   - Spawning subtasks
   - Handling CONFLICT exit codes
7. **Task File Format** — link to SPEC.md, quick overview
8. **TUI Guide** — screenshot (ASCII art mockup), keybinding reference
9. **Configuration** — `.kora.yml` reference
10. **Contributing** — task-based contribution workflow (dogfooding!)

## Acceptance Criteria

- [ ] README renders correctly on GitHub
- [ ] Quick Start works from copy-paste (no gaps)
- [ ] Agent workflow section has copy-pasteable shell snippets
- [ ] All CLI commands documented with at least one example
