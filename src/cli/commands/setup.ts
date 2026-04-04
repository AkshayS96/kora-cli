import { Command } from 'commander';
import { checkbox, confirm } from '@inquirer/prompts';
import fs from 'fs';
import path from 'path';
import os from 'os';
import chalk from 'chalk';

// ─── Tool Definitions ─────────────────────────────────────────────────────────

interface ToolDef {
  id: string;
  name: string;
  description: string;
  /** Whether this tool supports global-level config */
  supportsGlobal: boolean;
  /** Files to generate */
  generate: (opts: { projectDir: string; forceProject: boolean }) => GeneratedFile[];
}

interface GeneratedFile {
  path: string;
  content: string;
  /** If true, append to existing file using kora delimiters. If false, write or overwrite. */
  append: boolean;
  label: string;
}

// ─── Shared Instructions ──────────────────────────────────────────────────────

const KORA_INSTRUCTIONS = `## Task Management — Kora

This project uses Kora (\`kora\`) for git-native task management.
Tasks are stored as markdown files in \`.kora/tasks/\`.

### Before starting work:
- Run \`kora list\` to see all tasks
- Run \`kora list --available\` to find unassigned tasks ready for work
- Run \`kora claim <id>\` to claim a task (race-safe for concurrent agents)

### While working:
- Run \`kora comment <id> "progress update"\` to log progress
- Run \`kora block <id>\` if you hit a blocker
- Run \`kora handoff <id>\` when pausing work to write context for the next agent

### When done:
- Run \`kora complete <id>\` to mark the task as done
- Always leave a final comment summarizing what was accomplished

### Creating tasks:
- Run \`kora create "title" -p <priority> --folder <area>\` to create new tasks
- Priorities: low, medium, high, critical
- Use \`--labels\` to tag tasks (e.g. \`--labels core,ui\`)

### Project Knowledge Base (Incremental Synthesis):
- Knowledge is stored in \`.kora/wiki/\` as \`KNOWLEDGE-XXXX.md\` files.
- Run \`kora knowledge list\` to see existing knowledge entities.
- Run \`kora knowledge create "Title" --type <type> --content "..."\` to synthesize new knowledge.
- Types: concept, person, system, event, doc_summary, technical_spec, meeting_notes.
- When you learn something persistent (not just task-specific), file it in the Knowledge Base.
- Link tasks to knowledge by mentioning the KNOWLEDGE-ID in task comments.

### Task lifecycle:
\`\`\`
backlog → todo → in-progress → review → done
                → blocked (use \`kora unblock <id>\` to resume)
\`\`\`

### Rules:
- Never modify \`.kora/tasks/\` files directly — always use the \`kora\` CLI
- Check \`kora list --status blocked\` to see if you can unblock others first
- Set \`KORA_AGENT_ID\` and \`KORA_RUN_ID\` env vars for agent identity tracking
`;

// ─── Delimiter helpers ────────────────────────────────────────────────────────

const KORA_START = '<!-- kora:start -->';
const KORA_END = '<!-- kora:end -->';

function wrapWithDelimiters(content: string): string {
  return `${KORA_START}\n${content}\n${KORA_END}`;
}

function replaceOrAppendSection(existing: string, newSection: string): string {
  const wrapped = wrapWithDelimiters(newSection);
  const startIdx = existing.indexOf(KORA_START);
  const endIdx = existing.indexOf(KORA_END);

  if (startIdx !== -1 && endIdx !== -1) {
    // Replace existing section
    return existing.slice(0, startIdx) + wrapped + existing.slice(endIdx + KORA_END.length);
  }
  // Append
  return existing.trimEnd() + '\n\n' + wrapped + '\n';
}

// ─── Claude Code Slash Commands ───────────────────────────────────────────────

const CLAUDE_CMD_NEXT = `---
allowed-tools: Bash
---
Find and start the next available Kora task.

1. Run \`kora list --available --format json\` to find unassigned tasks
2. Pick the highest priority task
3. Run \`kora claim <id>\` to claim it
4. Read the task details with \`kora show <id>\`
5. Begin working on the task based on its title and description

$ARGUMENTS
`;

const CLAUDE_CMD_STATUS = `---
allowed-tools: Bash
---
Show the current Kora board status.

1. Run \`kora stats\` to see board metrics
2. Run \`kora list --format table\` to see all tasks
3. Summarize: how many tasks per status, any blocked tasks, who's working on what

$ARGUMENTS
`;

const CLAUDE_CMD_DONE = `---
allowed-tools: Bash
---
Complete the current Kora task.

1. Identify the task you've been working on (check recent \`kora list --status in-progress\`)
2. Run \`kora comment <id> "Summary: <brief summary of what was done>"\`
3. Run \`kora complete <id>\`
4. Report what was completed

$ARGUMENTS
`;

const CLAUDE_CMD_HANDOFF = `---
allowed-tools: Bash
---
Write a context handoff for the current task so the next agent can pick up seamlessly.

1. Identify the task you've been working on
2. Run \`kora handoff <id>\` — this will prompt for:
   - Progress percentage
   - Summary of what's done
   - Next steps
   - Any blockers
   - Files touched
3. Confirm the handoff was written successfully

$ARGUMENTS
`;

// ─── Tool Generators ──────────────────────────────────────────────────────────

const tools: ToolDef[] = [
  {
    id: 'claude',
    name: 'Claude Code',
    description: 'CLAUDE.md + /project slash commands',
    supportsGlobal: true,
    generate({ projectDir, forceProject }) {
      const files: GeneratedFile[] = [];
      const home = os.homedir();

      if (forceProject) {
        // Project-level CLAUDE.md
        files.push({
          path: path.join(projectDir, 'CLAUDE.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: 'CLAUDE.md (appended Kora section)',
        });
        // Project-level commands
        const cmdDir = path.join(projectDir, '.claude', 'commands');
        files.push(
          { path: path.join(cmdDir, 'kora-next.md'), content: CLAUDE_CMD_NEXT, append: false, label: '.claude/commands/kora-next.md' },
          { path: path.join(cmdDir, 'kora-status.md'), content: CLAUDE_CMD_STATUS, append: false, label: '.claude/commands/kora-status.md' },
          { path: path.join(cmdDir, 'kora-done.md'), content: CLAUDE_CMD_DONE, append: false, label: '.claude/commands/kora-done.md' },
          { path: path.join(cmdDir, 'kora-handoff.md'), content: CLAUDE_CMD_HANDOFF, append: false, label: '.claude/commands/kora-handoff.md' },
        );
      } else {
        // Global CLAUDE.md
        files.push({
          path: path.join(home, '.claude', 'CLAUDE.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: '~/.claude/CLAUDE.md (global, appended)',
        });
        // Global commands
        const cmdDir = path.join(home, '.claude', 'commands');
        files.push(
          { path: path.join(cmdDir, 'kora-next.md'), content: CLAUDE_CMD_NEXT, append: false, label: '~/.claude/commands/kora-next.md' },
          { path: path.join(cmdDir, 'kora-status.md'), content: CLAUDE_CMD_STATUS, append: false, label: '~/.claude/commands/kora-status.md' },
          { path: path.join(cmdDir, 'kora-done.md'), content: CLAUDE_CMD_DONE, append: false, label: '~/.claude/commands/kora-done.md' },
          { path: path.join(cmdDir, 'kora-handoff.md'), content: CLAUDE_CMD_HANDOFF, append: false, label: '~/.claude/commands/kora-handoff.md' },
        );
      }

      return files;
    },
  },
  {
    id: 'cursor',
    name: 'Cursor',
    description: '.cursor/rules/kora.mdc',
    supportsGlobal: false,
    generate({ projectDir }) {
      const mdcContent = `---
description: "Kora task management — claim, update, and complete tasks using the kora CLI"
alwaysApply: true
---

${KORA_INSTRUCTIONS}`;
      return [{
        path: path.join(projectDir, '.cursor', 'rules', 'kora.mdc'),
        content: mdcContent,
        append: false,
        label: '.cursor/rules/kora.mdc',
      }];
    },
  },
  {
    id: 'cline',
    name: 'Cline',
    description: '.clinerules/kora.md',
    supportsGlobal: false,
    generate({ projectDir }) {
      return [{
        path: path.join(projectDir, '.clinerules', 'kora.md'),
        content: KORA_INSTRUCTIONS,
        append: false,
        label: '.clinerules/kora.md',
      }];
    },
  },
  {
    id: 'windsurf',
    name: 'Windsurf',
    description: '.windsurf/rules/kora.md',
    supportsGlobal: false,
    generate({ projectDir }) {
      return [{
        path: path.join(projectDir, '.windsurf', 'rules', 'kora.md'),
        content: KORA_INSTRUCTIONS,
        append: false,
        label: '.windsurf/rules/kora.md',
      }];
    },
  },
  {
    id: 'codex',
    name: 'Codex / Copilot',
    description: 'AGENTS.md + .github/copilot-instructions.md',
    supportsGlobal: true,
    generate({ projectDir, forceProject }) {
      const files: GeneratedFile[] = [];
      const home = os.homedir();

      if (forceProject) {
        files.push(
          { path: path.join(projectDir, 'AGENTS.md'), content: KORA_INSTRUCTIONS, append: true, label: 'AGENTS.md (appended)' },
          { path: path.join(projectDir, '.github', 'copilot-instructions.md'), content: KORA_INSTRUCTIONS, append: true, label: '.github/copilot-instructions.md (appended)' },
        );
      } else {
        // Global AGENTS.md
        files.push({
          path: path.join(home, '.codex', 'AGENTS.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: '~/.codex/AGENTS.md (global, appended)',
        });
        // Project-level copilot instructions (no global equivalent)
        files.push({
          path: path.join(projectDir, '.github', 'copilot-instructions.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: '.github/copilot-instructions.md (appended)',
        });
      }

      return files;
    },
  },
  {
    id: 'gemini',
    name: 'Gemini CLI',
    description: 'GEMINI.md',
    supportsGlobal: true,
    generate({ projectDir, forceProject }) {
      const home = os.homedir();

      if (forceProject) {
        return [{
          path: path.join(projectDir, 'GEMINI.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: 'GEMINI.md (appended)',
        }];
      } else {
        return [{
          path: path.join(home, '.gemini', 'GEMINI.md'),
          content: KORA_INSTRUCTIONS,
          append: true,
          label: '~/.gemini/GEMINI.md (global, appended)',
        }];
      }
    },
  },
];

// ─── File Writing ─────────────────────────────────────────────────────────────

function writeFile(file: GeneratedFile): void {
  fs.mkdirSync(path.dirname(file.path), { recursive: true });

  if (file.append && fs.existsSync(file.path)) {
    const existing = fs.readFileSync(file.path, 'utf8');
    const updated = replaceOrAppendSection(existing, file.content);
    fs.writeFileSync(file.path, updated, 'utf8');
  } else {
    if (file.append) {
      // File doesn't exist yet, create with delimiters
      fs.writeFileSync(file.path, wrapWithDelimiters(file.content) + '\n', 'utf8');
    } else {
      fs.writeFileSync(file.path, file.content, 'utf8');
    }
  }
}

// ─── Register Command ─────────────────────────────────────────────────────────

export function register(program: Command) {
  program
    .command('setup')
    .description('Generate AI agent integration files (Claude Code, Cursor, Cline, etc.)')
    .option('--local', 'Force project-level output for all tools (instead of global)')
    .option('--all', 'Skip interactive prompt and generate for all tools')
    .action(async (opts: { local?: boolean; all?: boolean }) => {
      const projectDir = program.opts().project || process.cwd();
      const forceProject = !!opts.local;

      console.log('');
      console.log(chalk.cyan('  ⬡ Kora') + chalk.gray(' — AI Agent Setup'));
      console.log('');

      let selectedIds: string[];

      if (opts.all) {
        selectedIds = tools.map(t => t.id);
      } else {
        selectedIds = await checkbox({
          message: 'Select tools to integrate with:',
          choices: tools.map(t => ({
            value: t.id,
            name: `${t.name}  ${chalk.gray(`(${t.description})`)}`,
            checked: ['claude', 'cursor', 'cline'].includes(t.id), // Pre-select popular ones
          })),
        });
      }

      if (selectedIds.length === 0) {
        console.log(chalk.yellow('  No tools selected. Nothing to do.'));
        return;
      }

      // Show scope info
      if (!forceProject) {
        const globalTools = selectedIds.filter(id => tools.find(t => t.id === id)?.supportsGlobal);
        const projectTools = selectedIds.filter(id => !tools.find(t => t.id === id)?.supportsGlobal);
        if (globalTools.length > 0) {
          console.log(chalk.gray(`  Global scope: ${globalTools.map(id => tools.find(t => t.id === id)?.name).join(', ')}`));
        }
        if (projectTools.length > 0) {
          console.log(chalk.gray(`  Project scope: ${projectTools.map(id => tools.find(t => t.id === id)?.name).join(', ')}`));
        }
        console.log('');
      }

      // Generate files
      const allFiles: GeneratedFile[] = [];
      for (const id of selectedIds) {
        const tool = tools.find(t => t.id === id);
        if (!tool) continue;
        const files = tool.generate({ projectDir, forceProject });
        allFiles.push(...files);
      }

      // Write them
      const created: string[] = [];
      const updated: string[] = [];

      for (const file of allFiles) {
        const existed = fs.existsSync(file.path);
        try {
          writeFile(file);
          if (existed && file.append) {
            updated.push(file.label);
          } else {
            created.push(file.label);
          }
        } catch (err) {
          console.log(chalk.red(`  ✗ Failed: ${file.label} — ${(err as Error).message}`));
        }
      }

      // Print summary
      console.log(chalk.green('  Done!\n'));
      if (created.length > 0) {
        console.log(chalk.white('  Created:'));
        for (const f of created) {
          console.log(chalk.green(`    ✓ `) + f);
        }
      }
      if (updated.length > 0) {
        console.log(chalk.white('  Updated:'));
        for (const f of updated) {
          console.log(chalk.yellow(`    ↻ `) + f);
        }
      }
      console.log('');
    });
}
