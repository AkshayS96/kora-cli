import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('unblock <id>')
    .description('Unblock a task and resume it')
    .option('--comment <text>', 'Optional note about unblocking')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .action(async (id: string, opts: UnblockOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';
      const newStatus = task.assigned_to.type !== 'unassigned' ? 'in-progress' : 'todo';

      await updateTask(id, { status: newStatus }, cwd);
      await appendComment(id, {
        id: generateCommentId(), at: new Date().toISOString(),
        author: { type: resolveActorType(agentId, config), id: agentId, run: opts.runId },
        body: `✅ Unblocked by ${agentId}${opts.comment ? ': ' + opts.comment : ''}`,
        type: 'system',
      }, cwd);

      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} unblock ${id}`, { noCommit: opts.noCommit, cwd });
      console.log(chalk.green('✅') + ` Task ${id} unblocked → ${newStatus}`);
    });
}

interface UnblockOpts { comment?: string; agentId?: string; runId?: string; noCommit?: boolean; }
