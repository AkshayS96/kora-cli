---
id: TASK-0013
title: "core/git.ts — simple-git wrapper for auto-commits"
status: todo
priority: high
labels: [core, git]
epic: EPIC-002
depends_on: [TASK-0001]
assigned_to: unassigned
estimate: "2h"
created_at: 2026-04-03T14:00:00Z
---

## Description

Wrap `simple-git` to provide auto-commit functionality after task mutations.
Every command that changes task state should commit the change with a
conventional message like `task: update t_abc123 status to done`.

## API to Implement

```typescript
export interface GitWrapper {
  isGitRepo(): Promise<boolean>
  getRepoName(): Promise<string>
  getCurrentBranch(): Promise<string>
  commitTaskChange(
    files: string[],
    message: string,
    options?: { noCommit?: boolean }
  ): Promise<void>
  getRecentTaskCommits(limit?: number): Promise<GitCommit[]>
  pullLatest(): Promise<void>
}
```

## Commit Message Format

`{prefix} {action} {taskId}: {title}`

Examples:
- `task: create t_k2mxp9af: Implement auth flow`
- `task: update t_k2mxp9af status: in-progress → done`
- `task: handoff t_k2mxp9af by claude-opus-4`

Prefix comes from `.kora.yml` `git.commit_prefix` (default: `"task:"`).

## Acceptance Criteria

- [ ] `--no-commit` flag skips the auto-commit
- [ ] Respects `git.auto_commit: false` in config
- [ ] `getRecentTaskCommits()` used by Activity stream
- [ ] Graceful error if git is not available (fall back silently)
- [ ] Agent ID included in commit metadata when `--agent-id` is set
