import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { getTask, updateTask, appendComment } from '../../core/store.js';
import { generateCommentId } from '../../core/ids.js';
import { commitTaskChange } from '../../core/git.js';
import { getConfig, resolveActorType } from '../../config/load.js';
import type { Status, Priority } from '../../core/task.js';

export function register(program: Command): void {
  program
    .command('update <id>')
    .description('Update task fields')
    .option('--status <s>', 'New status')
    .option('--priority <p>', 'New priority')
    .option('--estimate <e>', 'New estimate')
    .option('--due <d>', 'New due date')
    .option('--title <t>', 'New title')
    .option('--description <d>', 'New description')
    .option('-l, --label <label>', 'Add label (repeatable)', collect, [])
    .option('--remove-label <label>', 'Remove label (repeatable)', collect, [])
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .option('--run-id <id>', 'Agent run ID', process.env['KORA_RUN_ID'])
    .option('--no-commit', 'Skip git commit')
    .option('--json', 'Output updated task as JSON')
    .action(async (id: string, opts: UpdateOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) {
        process.stderr.write(chalk.red(`Task ${id} not found\n`));
        process.exit(2);
      }

      const config = getConfig();
      const agentId = opts.agentId || process.env['USER'] || 'unknown';

      const patch: Record<string, unknown> = {};
      const oldStatus = task.status;

      if (opts.status) patch['status'] = opts.status;
      if (opts.priority) patch['priority'] = opts.priority;
      if (opts.estimate) patch['estimate'] = opts.estimate;
      if (opts.due) patch['due_at'] = opts.due;
      if (opts.title) patch['title'] = opts.title;
      if (opts.description) patch['description'] = opts.description;

      if (opts.label.length > 0 || opts.removeLabel.length > 0) {
        let labels = [...task.labels];
        labels.push(...opts.label.filter(l => !labels.includes(l)));
        labels = labels.filter(l => !opts.removeLabel.includes(l));
        patch['labels'] = labels;
      }

      const updated = await updateTask(id, patch as Partial<typeof task>, cwd);

      // Auto-append status-change comment
      if (opts.status && opts.status !== oldStatus) {
        const actorType = resolveActorType(agentId, config);
        await appendComment(id, {
          id: generateCommentId(),
          at: new Date().toISOString(),
          author: { type: actorType, id: agentId, run: opts.runId },
          body: `Status changed: ${oldStatus} → ${opts.status}`,
          type: 'status-change',
        }, cwd);
      }

      const commitMsg = `${config.git.commit_prefix} update ${id}: ${Object.keys(patch).join(', ')}`;
      await commitTaskChange(['.tasks'], commitMsg, { noCommit: opts.noCommit, cwd });

      if (opts.json) {
        console.log(JSON.stringify(updated, null, 2));
      } else {
        console.log(chalk.green('✓') + ` Task ${id} updated`);
        for (const [k, v] of Object.entries(patch)) {
          console.log(`  ${chalk.dim(k + ':')} ${v}`);
        }
      }
    });
}

function collect(val: string, prev: string[]): string[] {
  return [...prev, val];
}

interface UpdateOpts {
  status?: string;
  priority?: string;
  estimate?: string;
  due?: string;
  title?: string;
  description?: string;
  label: string[];
  removeLabel: string[];
  agentId?: string;
  runId?: string;
  noCommit?: boolean;
  json?: boolean;
}
