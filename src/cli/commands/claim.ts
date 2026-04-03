import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { acquireLock, releaseLock } from '../../core/lock.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';
import { startSession } from '../../core/time.js';

export function register(program: Command): void {
  program
    .command('claim <id>')
    .description('Claim a task (race-safe — for agents)')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Agent run/session ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .action(async (id: string, opts: ClaimOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';
      const runId = opts.runId || 'manual';

      // Step 1: Acquire lock file
      const lockResult = await acquireLock(id, agentId, runId, cwd);
      if (!lockResult.success) {
        process.stdout.write(`CONFLICT: already claimed by ${lockResult.claimedBy}\n`);
        process.exit(1);
      }

      try {
        // Step 2: Read current task
        const task = await getTask(id, cwd);
        if (!task) {
          releaseLock(id, cwd);
          process.stderr.write(chalk.red(`Task ${id} not found\n`));
          process.exit(2);
        }

        // Step 3: Check if someone else already claimed it
        if (task.assigned_to.type !== 'unassigned' && task.assigned_to.id !== agentId) {
          releaseLock(id, cwd);
          process.stdout.write(`CONFLICT: already claimed by ${task.assigned_to.id}\n`);
          process.exit(1);
        }

        // Step 4: Claim it
        const actorType = resolveActorType(agentId, config);
        const timeTracking = startSession(task.time_tracking, agentId);

        await updateTask(id, {
          status: 'in-progress',
          assigned_to: {
            type: actorType as 'human' | 'agent',
            id: agentId,
            run: runId,
            claimed_at: new Date().toISOString(),
          },
          time_tracking: timeTracking,
        }, cwd);

        await appendComment(id, {
          id: generateCommentId(),
          at: new Date().toISOString(),
          author: { type: actorType, id: agentId, run: runId },
          body: `Claimed by ${agentId}${runId !== 'manual' ? ` (${runId})` : ''}`,
          type: 'system',
        }, cwd);

        // Step 5: Release lock and commit
        releaseLock(id, cwd);

        const commitMsg = `${config.git.commit_prefix} claim ${id} by ${agentId}`;
        await commitTaskChange(['.tasks'], commitMsg, { noCommit: opts.noCommit, cwd });

        process.stdout.write(`CLAIMED ${id}\n`);
      } catch (err) {
        releaseLock(id, cwd);
        process.stderr.write(`Error: ${(err as Error).message}\n`);
        process.exit(1);
      }
    });
}

interface ClaimOpts {
  agentId?: string;
  runId?: string;
  noCommit?: boolean;
}
