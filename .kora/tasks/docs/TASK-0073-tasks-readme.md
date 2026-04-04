---
id: TASK-0073
title: ".tasks/README.md — task format guide for contributors + agents"
status: todo
priority: low
labels: [docs, tasks-dir]
epic: EPIC-007
depends_on: [TASK-0071]
assigned_to: unassigned
estimate: "45m"
created_at: 2026-04-03T14:00:00Z
---

## Description

Write (this file!) the `.tasks/README.md` explaining the folder structure,
task file format, and naming conventions for human contributors and AI agents
discovering the task board for the first time.

## Content

- Folder structure table (epics/, core/, cli/, tui/, config/, testing/, docs/, misc/)
- Task file YAML frontmatter format with all fields
- Naming conventions (TASK-XXXX-slug.md, EPIC-NNN-slug.md)
- How to create a new task manually
- Link to SPEC.md for full schema

## Acceptance Criteria

- [ ] An AI agent reading this file understands how to find and use tasks
- [ ] Folder purpose table is accurate to actual folder structure
- [ ] Example task YAML is valid and matches schema
