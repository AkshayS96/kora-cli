import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('assign <id> [assignee]')
    .description('Assign a task to a human or agent')
    .option('--unassign', 'Clear assignment')
    .option('--agent-id <id>', 'Your identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .action(async (id: string, assignee: string | undefined, opts: AssignOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      const config = getConfig();
      const actor = opts.agentId || process.env['USER'] || 'unknown';

      const patch = opts.unassign
        ? { assigned_to: { type: 'unassigned' as const, id: '' } }
        : {
            assigned_to: {
              type: resolveActorType(assignee ?? actor, config) as 'human' | 'agent',
              id: assignee ?? actor,
              claimed_at: new Date().toISOString(),
            },
          };

      await updateTask(id, patch, cwd);
      const body = opts.unassign
        ? `Unassigned by ${actor}`
        : `Assigned to ${assignee ?? actor} by ${actor}`;

      await appendComment(id, {
        id: generateCommentId(), at: new Date().toISOString(),
        author: { type: resolveActorType(actor, config), id: actor, run: opts.runId },
        body, type: 'assignment',
      }, cwd);

      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} assign ${id} to ${assignee ?? 'unassigned'}`, { noCommit: opts.noCommit, cwd });
      console.log(chalk.green('✓') + ` ${body}`);
    });
}

interface AssignOpts { unassign?: boolean; agentId?: string; runId?: string; noCommit?: boolean; }
