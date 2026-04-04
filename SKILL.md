# Skill: Agent Project Manager (Kora)

This skill provides a standardized workflow for AI agents to interact with the Kora CLI (`kora`). Using this skill, agents can autonomously discover tasks, manage project state, and synthesize persistent knowledge into the Knowledge Base.

## Workflow

### 1. Discovery
Check for available work.
- **Command:** `kora list --available --json`
- **Action:** Analyze the list to find a task. Ensure it isn't blocked.

### 2. Claiming
Lock the task to yourself.
- **Command:** `kora claim <id>`
- **Action:** Moves the task to `in-progress` and assigns it to the current agent.

### 3. Execution & Progress
Log your activity while working.
- **Command:** `kora comment <id> "Updated the auth middleware..."`
- **Action:** Keeps a git-native record of your progress.

### 4. Knowledge Synthesis
If you discover persistent information (architecture decisions, API schemas, person roles), file it in the **Project Knowledge Base**.
- **Command:** `kora knowledge create "Title" --type concept --content "..."`
- **Action:** Ensures the project's "memory" grows incrementally.

### 5. Completion
Finalize the work.
- **Command:** `kora complete <id>`
- **Action:** Marks the task as `done`.

## Tool Capabilities
- `kora list`: Discover work.
- `kora create <title>`: Create new tasks.
- `kora claim <id>`: Lock a task.
- `kora comment <id> "..."`: Log progress.
- `kora knowledge create`: Synthesize persistent knowledge.
- `kora knowledge update`: Patch existing knowledge.
- `kora complete <id>`: Finalize work.

## Integration
This skill is designed to work with the `agent-tasks-cli` package. Ensure it is installed and linked in your environment.
