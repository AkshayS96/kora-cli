# Skill: Agent Task Manager

This skill provides a standardized workflow for AI agents to interact with the `agent-tasks` CLI. Using this skill, agents can autonomously discover, claim, execute, and complete tasks within a project.

## Workflow

### 1. Discovery
Before starting work, the agent must check for available tasks.
- **Command:** `tasks list --status todo --json`
- **Action:** Analyze the list to find a task that matches your expertise. Check the `isBlocked` property to ensure you aren't waiting on dependencies.

### 2. Research & Planning
Once a task ID is selected (e.g., `TASK-1234`), read the full details.
- **File:** Open the corresponding Markdown file in `.kora/tasks/` (or `.kora/tasks/local/`).
- **Action:** Understand the acceptance criteria and implementation plan described in the file.

### 3. Claiming
Formally assign the task to yourself to prevent other agents from duplicating work.
- **Command:** `tasks claim <id> --by <agent-name>`
- **Action:** This moves the task to `in-progress` and sets you as the assignee.

### 4. Implementation
Perform the required coding, testing, and validation as specified in the task description.

### 5. Completion
Once the code is verified and tests pass, mark the task as done.
- **Command:** `tasks complete <id>`
- **Action:** This unlocks any dependent tasks for other agents.

## Tool Capabilities
- `tasks list`: Discover work.
- `tasks add <title>`: Break down complex goals into sub-tasks.
- `tasks claim <id>`: Lock a task.
- `tasks update <id> --status review`: Hand off for review.
- `tasks complete <id>`: Finalize work.

## Integration
This skill is designed to work with the `agent-tasks-cli` package. Ensure it is installed and linked in your environment.
