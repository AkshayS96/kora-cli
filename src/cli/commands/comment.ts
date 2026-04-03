import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';
import type { CommentType } from '../../core/task.js';

export function register(program: Command): void {
  program
    .command('comment <id> [body]')
    .description('Append a comment to a task (body can be piped from stdin)')
    .option('--type <type>', 'Comment type: comment|status-change|assignment|handoff|system', 'comment')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .option('--json', 'Output created comment as JSON')
    .action(async (id: string, bodyArg: string | undefined, opts: CommentOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) { process.stderr.write(chalk.red(`Task ${id} not found\n`)); process.exit(2); }

      // Read from argument or stdin
      let body = bodyArg ?? '';
      if (!body && !process.stdin.isTTY) {
        body = await readStdin();
      }
      if (!body.trim()) {
        process.stderr.write(chalk.red('Comment body cannot be empty. Pass as argument or pipe from stdin.\n'));
        process.exit(1);
      }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';
      const comment = {
        id: generateCommentId(),
        at: new Date().toISOString(),
        author: { type: resolveActorType(agentId, config), id: agentId, run: opts.runId },
        body: body.trim(),
        type: (opts.type as CommentType) || 'comment',
      };

      await appendComment(id, comment, cwd);
      await commitTaskChange(['.tasks'], `${config.git.commit_prefix} comment ${id}`, { noCommit: opts.noCommit, cwd });

      if (opts.json) {
        console.log(JSON.stringify(comment, null, 2));
      } else {
        console.log(chalk.green('✓') + ` Comment added to ${id}`);
      }
    });
}

async function readStdin(): Promise<string> {
  return new Promise(resolve => {
    let data = '';
    process.stdin.on('data', chunk => { data += chunk; });
    process.stdin.on('end', () => resolve(data));
  });
}

interface CommentOpts { type: string; agentId?: string; runId?: string; noCommit?: boolean; json?: boolean; }
