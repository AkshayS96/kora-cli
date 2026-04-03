import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';
import { completeSession, parseEstimate, formatDuration } from '../../core/time.js';

export function register(program: Command): void {
  program
    .command('complete <id>')
    .description('Mark a task as done')
    .option('--time-spent <est>', 'Override computed time (e.g. "2h 15m")')
    .option('--comment <text>', 'Completion note')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .option('--json', 'Output updated task as JSON')
    .action(async (id: string, opts: CompleteOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';
      const actorType = resolveActorType(agentId, config);

      let timeTracking = completeSession(task.time_tracking);
      if (opts.timeSpent) {
        timeTracking = { ...timeTracking, total_seconds: parseEstimate(opts.timeSpent) };
      }
      const duration = formatDuration(timeTracking.total_seconds);

      const updated = await updateTask(id, { status: 'done', time_tracking: timeTracking }, cwd);
      await appendComment(id, {
        id: generateCommentId(), at: new Date().toISOString(),
        author: { type: actorType, id: agentId, run: opts.runId },
        body: `✅ Completed by ${agentId} in ${duration}${opts.comment ? '\n' + opts.comment : ''}`,
        type: 'system',
      }, cwd);

      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} complete ${id}`, { noCommit: opts.noCommit, cwd });

      if (opts.json) {
        console.log(JSON.stringify(updated, null, 2));
      } else {
        console.log(chalk.green('✅') + ` Task ${id} completed in ${chalk.yellow(duration)}`);
      }
    });
}

interface CompleteOpts { timeSpent?: string; comment?: string; agentId?: string; runId?: string; noCommit?: boolean; json?: boolean; }
