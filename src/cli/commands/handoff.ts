import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';
import { pauseSession } from '../../core/time.js';
import type { ContextHandoff } from '../../core/task.js';

export function register(program: Command): void {
  program
    .command('handoff <id>')
    .description('Write a context handoff and release a task for the next agent')
    .requiredOption('--summary <text>', 'What was done')
    .requiredOption('--next-steps <text>', 'What the next agent/human should do')
    .option('--progress <n>', 'Progress percentage 0-100', '50')
    .option('--files <file>', 'File touched (repeatable)', collect, [])
    .option('--blocked-on <text>', 'What is blocking (sets status to blocked)')
    .option('--partial <text>', 'Partial output snippet')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .action(async (id: string, opts: HandoffOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';
      const runId = opts.runId || 'manual';
      const actorType = resolveActorType(agentId, config);
      const now = new Date().toISOString();

      const handoff: ContextHandoff = {
        summary: opts.summary,
        progress_pct: parseInt(opts.progress, 10),
        blocked_on: opts.blockedOn || null,
        files_touched: opts.files,
        next_steps: opts.nextSteps,
        partial_output: opts.partial || null,
        written_at: now,
        written_by: { type: actorType, id: agentId, run: runId },
      };

      const timeTracking = pauseSession(task.time_tracking);

      await updateTask(id, {
        status: opts.blockedOn ? 'blocked' : 'todo',
        assigned_to: { type: 'unassigned', id: '' },
        context_handoff: handoff,
        time_tracking: timeTracking,
      }, cwd);

      const commentBody = [
        `🤝 Handoff by ${agentId}${runId !== 'manual' ? ` (${runId})` : ''}`,
        `Progress: ${opts.progress}%`,
        `Done: ${opts.summary}`,
        `Next: ${opts.nextSteps}`,
        opts.files.length > 0 ? `Files: ${opts.files.join(', ')}` : '',
        opts.blockedOn ? `Blocked on: ${opts.blockedOn}` : '',
      ].filter(Boolean).join('\n');

      await appendComment(id, {
        id: generateCommentId(), at: now,
        author: { type: actorType, id: agentId, run: runId },
        body: commentBody, type: 'handoff',
      }, cwd);

      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} handoff ${id} by ${agentId}`, { noCommit: opts.noCommit, cwd });
      console.log(chalk.yellow('🤝') + ` Task ${id} handed off`);
      console.log(chalk.dim(`  Status: ${opts.blockedOn ? 'blocked' : 'todo'} | Unassigned | Ready to claim`));
    });
}

function collect(val: string, prev: string[]): string[] { return [...prev, val]; }

interface HandoffOpts {
  summary: string; nextSteps: string; progress: string;
  files: string[]; blockedOn?: string; partial?: string;
  agentId?: string; runId?: string; noCommit?: boolean;
}
