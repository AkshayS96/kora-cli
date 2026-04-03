import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('block <id>')
    .description('Mark a task as blocked')
    .requiredOption('-r, --reason <reason>', 'Reason for blocking (required)')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .action(async (id: string, opts: BlockOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';

      await updateTask(id, { status: 'blocked' }, cwd);
      await appendComment(id, {
        id: generateCommentId(), at: new Date().toISOString(),
        author: { type: resolveActorType(agentId, config), id: agentId, run: opts.runId },
        body: `🚫 Blocked: ${opts.reason}`,
        type: 'system',
      }, cwd);

      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} block ${id}: ${opts.reason}`, { noCommit: opts.noCommit, cwd });
      console.log(chalk.red('⛔') + ` Task ${id} blocked: ${opts.reason}`);
    });
}

interface BlockOpts { reason: string; agentId?: string; runId?: string; noCommit?: boolean; }
