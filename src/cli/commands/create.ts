import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { createTask } from '../../core/store.js';
import { defaultTimeTracking, defaultAssignee } from '../../core/task.js';
import type { Priority, Status } from '../../core/task.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('create [title]')
    .description('Create a new task')
    .option('-d, --description <desc>', 'Task description (markdown)')
    .option('-l, --label <label>', 'Add a label (repeatable)', collect, [])
    .option('-p, --priority <p>', 'Priority: low|medium|high|critical', 'medium')
    .option('-e, --estimate <est>', 'Time estimate: "2h", "30m", "3d"')
    .option('--due <date>', 'Due date (ISO8601)')
    .option('--assign <assignee>', 'Assignee username or agent ID')
    .option('--depends-on <id>', 'Task ID this depends on (repeatable)', collect, [])
    .option('--spawn-from <id>', 'Parent task ID (creates a subtask)')
    .option('--folder <folder>', 'Subfolder under .kora/tasks/ (default: misc)', 'misc')
    .option('--status <status>', 'Initial status', 'todo')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Agent run/session ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git auto-commit')
    .option('--json', 'Output created task as JSON')
    .action(async (titleArg: string | undefined, opts: CreateOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const config = getConfig();
      const title = titleArg || 'Untitled Task';
      const agentId = opts.agentId || process.env['KORA_AGENT_ID'] || process.env['USER'] || 'unknown';
      const actorType = resolveActorType(agentId, config);

      const assignedTo = opts.assign
        ? {
            type: resolveActorType(opts.assign, config) as 'human' | 'agent',
            id: opts.assign,
            claimed_at: new Date().toISOString(),
          }
        : defaultAssignee();

      const task = await createTask({
        title,
        description: opts.description || '',
        status: (opts.status as Status) || 'todo',
        priority: (opts.priority as Priority) || 'medium',
        labels: opts.label,
        estimate: opts.estimate,
        due_at: opts.due || null,
        created_by: { type: actorType, id: agentId, run: opts.runId },
        assigned_to: assignedTo,
        depends_on: opts.dependsOn,
        spawned_from: opts.spawnFrom || null,
        time_tracking: defaultTimeTracking(),
        comments: [],
        metadata: {},
        folder: opts.folder,
      } as Parameters<typeof createTask>[0], cwd);

      const commitMsg = `${config.git.commit_prefix} create ${task.id}: ${task.title}`;
      await commitTaskChange(['.kora'], commitMsg, {
        noCommit: opts.noCommit,
        cwd,
      });

      if (opts.json) {
        console.log(JSON.stringify(task, null, 2));
      } else {
        console.log(chalk.green('✓') + ` Task created: ${chalk.bold(task.id)}`);
        console.log(`  ${chalk.dim('Title:')}    ${task.title}`);
        console.log(`  ${chalk.dim('Status:')}   ${task.status} | ${chalk.dim('Priority:')} ${task.priority}`);
        console.log(`  ${chalk.dim('Folder:')}   .kora/tasks/${opts.folder}/`);
      }
    });
}

function collect(val: string, prev: string[]): string[] {
  return [...prev, val];
}

interface CreateOpts {
  description?: string;
  label: string[];
  priority: string;
  estimate?: string;
  due?: string;
  assign?: string;
  dependsOn: string[];
  spawnFrom?: string;
  folder: string;
  status: string;
  agentId?: string;
  runId?: string;
  noCommit?: boolean;
  json?: boolean;
}
