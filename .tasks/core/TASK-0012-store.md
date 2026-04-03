---
id: TASK-0012
title: "core/store.ts — atomic task read/write from .tasks/"
status: todo
priority: critical
labels: [core, storage, filesystem]
epic: EPIC-002
depends_on: [TASK-0010, TASK-0011]
assigned_to: unassigned
estimate: "4h"
created_at: 2026-04-03T14:00:00Z
---

## Description

The task store is the filesystem CRUD layer. Tasks live as YAML files in `.tasks/`
subfolders. All writes are atomic (write `.tmp` file then `rename`). The store
must support full-text search and status/label/assignee filtering.

## API to Implement

```typescript
export interface TaskStore {
  // Read
  getTask(id: string): Promise<Task | null>
  listTasks(filter?: TaskFilter): Promise<Task[]>
  findTaskFile(id: string): Promise<string | null>  // returns file path

  // Write (atomic)
  createTask(data: Omit<Task, 'id' | 'created_at' | 'updated_at'>): Promise<Task>
  updateTask(id: string, patch: Partial<Task>): Promise<Task>
  appendComment(id: string, comment: Comment): Promise<Task>

  // Utilities
  getTasksDir(): string
  watchTasks(callback: (event: TaskEvent) => void): () => void  // returns unsubscribe
}

export interface TaskFilter {
  status?: Status | Status[]
  assignee?: string
  labels?: string[]
  priority?: Priority
  available?: boolean  // unassigned + no blockers
}
```

## File Location Strategy

Tasks are stored in `.tasks/{subfolder}/{id}-{slug}.yml`. The store crawls
all subdirectories (except `.locks/`) to find tasks by ID.

## Acceptance Criteria

- [ ] Atomic writes: `.tmp` → `fs.rename()` (never leaves corrupt state)
- [ ] `listTasks()` searches all subdirectories recursively
- [ ] `filterTasks({ available: true })` returns only unblocked, unassigned tasks
- [ ] `updated_at` is automatically set on every write
- [ ] YAML serialized with `gray-matter` frontmatter format
- [ ] Schema validated with Zod on every read and write
