<p align="center">
  <h1 align="center">⬡ Kora</h1>
  <p align="center">Git-native task management for humans and AI agents</p>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/kora-dev"><img src="https://img.shields.io/npm/v/kora-dev.svg" alt="npm version"></a>
  <a href="https://www.npmjs.com/package/kora-dev"><img src="https://img.shields.io/npm/dm/kora-dev.svg" alt="npm downloads"></a>
  <a href="https://github.com/AkshayS96/kora-dev/blob/main/LICENSE"><img src="https://img.shields.io/npm/l/kora-dev.svg" alt="license"></a>
</p>

---


<p align="center">
  <img src="https://raw.githubusercontent.com/AkshayS96/kora-dev/main/assets/demo.gif" alt="Kora Board Demo" width="800">
</p>

## What is Kora?

Kora is a **CLI-first task board** that lives inside your git repo. No SaaS, no browser — just markdown files in `.kora/tasks/` that humans and AI agents share.

- **For humans** — A beautiful TUI kanban board with vim keybindings
- **For AI agents** — A race-safe CLI that agents use to claim, update, and hand off tasks
- **For teams** — Tasks are plain markdown committed to git. No vendor lock-in.

```
kora board
```

## Install

```bash
npm install -g kora-dev
```

Or use without installing:

```bash
npx kora-dev init
npx kora-dev board
```

## Quick Start

### 1. Initialize in your repo

```bash
cd your-project
kora init
```

This creates a `.kora/tasks/` directory and a `.kora/config.yml` config file.

### 2. Create tasks

```bash
kora create "Build authentication flow" -p high --folder core --labels auth,api
kora create "Fix CSS injection engine" -p medium --folder ui
kora create "Write integration tests" --labels testing
```

### 3. Open the board

```bash
kora board
```

Navigate with `j/k/h/l` (vim-style), press `Enter` to view details, `:` for the command palette.

### 4. Work on tasks

```bash
# Claim a task (race-safe — multiple agents won't collide)
kora claim TASK-abc123

# Log progress
kora comment TASK-abc123 "Implemented login endpoint, working on session handling"

# Mark as done
kora complete TASK-abc123
```

## AI Agent Integration

Kora is built for AI-first workflows. Run `kora setup` to instantly configure your AI coding tools:

```bash
kora setup
```

This generates integration files for all major AI coding tools:

| Tool | What's generated |
|------|-----------------|
| **Claude Code** | `CLAUDE.md` + custom slash commands (`/kora-next`, `/kora-done`) |
| **Cursor** | `.cursor/rules/kora.mdc` with `alwaysApply: true` |
| **Cline** | `.clinerules/kora.md` |
| **Windsurf** | `.windsurf/rules/kora.md` |
| **Codex / Copilot** | `AGENTS.md` + `.github/copilot-instructions.md` |
| **Gemini CLI** | `GEMINI.md` |

By default, files go to **global scope** (`~/`) where supported and **project scope** where required. Use `--local` to force everything into the current project.

```bash
# Generate for all tools at once
kora setup --all

# Force project-level only (useful for teams committing rules to git)
kora setup --all --local
```

### Agent Workflow

AI agents use Kora through the CLI. Set these environment variables for identity tracking:

```bash
export KORA_AGENT_ID="claude-opus-4"
export KORA_RUN_ID="run_abc123"
```

Then the agent workflow is:

```bash
# 1. Find available work
kora list --available --format json

# 2. Claim a task (race-safe locking)
kora claim TASK-abc123

# 3. Do the work, log progress
kora comment TASK-abc123 "Implemented feature X"

# 4. Hand off context when pausing
kora handoff TASK-abc123

# 5. Or complete when done
kora complete TASK-abc123
```

## Commands

| Command | Description |
|---------|-------------|
| `kora init` | Initialize `.kora/` in current repo |
| `kora create <title>` | Create a new task |
| `kora list` | List tasks (supports filters) |
| `kora show <id>` | Show full task details |
| `kora update <id>` | Update task fields |
| `kora assign <id> [user]` | Assign a task |
| `kora claim <id>` | Claim a task (race-safe for agents) |
| `kora comment <id> [body]` | Add a comment |
| `kora block <id>` | Mark as blocked |
| `kora unblock <id>` | Resume a blocked task |
| `kora handoff <id>` | Write a context handoff |
| `kora complete <id>` | Mark as done |
| `kora cancel <id>` | Cancel a task |
| `kora board` | Launch the TUI kanban board |
| `kora stats` | Print board metrics |
| `kora export` | Export to CSV, JSON, or Markdown |
| `kora watch` | Stream task events as NDJSON |
| `kora setup` | Generate AI agent integration files |
| `kora config` | Manage global settings |

## TUI Keybindings

| Key | Action |
|-----|--------|
| `j/k` or `↑/↓` | Navigate cards |
| `h/l` or `←/→` | Switch columns |
| `gg` / `G` | Jump to top / bottom |
| `Ctrl-u/d` | Page up / down |
| `Enter` | Open task detail |
| `e` | Edit task |
| `i` | Inline rename |
| `n` | Create new task |
| `c` | Quick comment |
| `[` / `]` | Move task left / right |
| `1-6` | Move to specific column |
| `:` | Command palette |
| `/` | Search & filter |
| `s` | Toggle projects sidebar |
| `t` | Toggle timeline view |
| `z` | Compact mode |
| `?` | Help |
| `q` | Quit |

## Search Syntax

The search bar (`/`) supports structured queries:

```
@alice          → filter by assignee
#backend        → filter by label
p:high          → filter by priority
status:blocked  → filter by status
agent:          → show agent-assigned tasks
free text       → search title & description
```

## Task File Format

Tasks are stored as markdown with YAML frontmatter. Each task lives in `.kora/tasks/<folder>/TASK-<id>-<slug>.md`:

```markdown
---
id: TASK-abc123
title: Build authentication flow
status: in-progress
priority: high
labels:
  - auth
  - api
assigned_to:
  type: human
  id: alice
created_by:
  type: human
  id: alice
created_at: '2025-01-15T10:30:00Z'
updated_at: '2025-01-15T14:20:00Z'
depends_on: []
comments:
  - id: c1
    at: '2025-01-15T12:00:00Z'
    author:
      type: agent
      id: claude-opus-4
    body: 'Implemented JWT token generation'
    type: comment
---

Implement OAuth2 login flow with JWT tokens...
```

## Configuration

### Project Config (`.kora/config.yml`)

```yaml
version: 1
board:
  columns: [backlog, todo, in-progress, blocked, review, done]
  wip_limits:
    in-progress: 3
    review: 2
```

### User Config (`~/.config/kora/config.yml`)

```yaml
ui:
  theme: default  # default, bright, neon, mono, matrix, dracula, sunset, light
```

Switch themes from the TUI with the command palette (`:` → "Switch to X theme").

## Multi-Project Support

Kora can manage tasks across multiple repos. If your workspace contains multiple projects with `.kora/` directories, the TUI will discover them automatically and let you switch between them with `s`.

## Why Kora?

| Feature | Kora | Jira | Linear | GitHub Issues |
|---------|------|------|--------|---------------|
| Works offline | ✅ | ❌ | ❌ | ❌ |
| Git-native | ✅ | ❌ | ❌ | ❌ |
| AI agent support | ✅ | ❌ | ❌ | Partial |
| Race-safe claiming | ✅ | ❌ | ❌ | ❌ |
| Context handoffs | ✅ | ❌ | ❌ | ❌ |
| No SaaS required | ✅ | ❌ | ❌ | ❌ |
| TUI board | ✅ | ❌ | ❌ | ❌ |
| Free | ✅ | ❌ | ❌ | ✅ |

## License

ISC
