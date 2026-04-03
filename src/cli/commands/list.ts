import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { listTasks } from '../../core/store.js';
import type { Task, Status, Priority } from '../../core/task.js';

const STATUS_COLORS: Record<string, string> = {
  backlog: 'gray',
  todo: 'blue',
  'in-progress': 'yellow',
  blocked: 'red',
  review: 'magenta',
  done: 'green',
  cancelled: 'gray',
};

const PRIORITY_COLORS: Record<string, string> = {
  critical: 'red',
  high: 'yellow',
  medium: 'blue',
  low: 'gray',
};

export function register(program: Command): void {
  program
    .command('list')
    .description('List tasks')
    .option('--status <status>', 'Filter by status (comma-separated)')
    .option('--assignee <id>', 'Filter by assignee')
    .option('--label <label>', 'Filter by label (repeatable)', collect, [])
    .option('--priority <p>', 'Filter by priority')
    .option('--mine', 'Tasks assigned to current user/agent')
    .option('--available', 'Unassigned + no unresolved blockers (for agents)')
    .option('--folder <folder>', 'Only search in specific subfolder')
    .option('--format <fmt>', 'Output format: table|json|ids', 'table')
    .option('--json', 'Shorthand for --format json')
    .option('--agent-id <id>', 'Agent identity', process.env['KORA_AGENT_ID'])
    .action(async (opts: ListOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();

      const format = opts.json ? 'json' : opts.format;
      const statuses = opts.status
        ? (opts.status.split(',').map(s => s.trim()) as Status[])
        : undefined;

      const agentId = opts.agentId || process.env['KORA_AGENT_ID'] || process.env['USER'];

      const tasks = await listTasks({
        status: statuses,
        assignee: opts.mine ? agentId : opts.assignee,
        labels: opts.label.length > 0 ? opts.label : undefined,
        priority: opts.priority as Priority | undefined,
        available: opts.available,
        folder: opts.folder,
      }, cwd);

      if (tasks.length === 0) {
        if (format !== 'json' && format !== 'ids') {
          console.log(chalk.dim('No tasks found.'));
        } else if (format === 'json') {
          console.log('[]');
        }
        return;
      }

      switch (format) {
        case 'json':
          console.log(JSON.stringify(tasks, null, 2));
          break;

        case 'ids':
          tasks.forEach(t => console.log(t.id));
          break;

        default:
          renderTable(tasks);
      }
    });
}

function renderTable(tasks: Task[]): void {
  const idW = 12, titleW = 32, statusW = 14, priW = 10, assigneeW = 18, labelsW = 18;

  const header = [
    chalk.bold('ID').padEnd(idW),
    chalk.bold('TITLE').padEnd(titleW),
    chalk.bold('STATUS').padEnd(statusW),
    chalk.bold('PRIORITY').padEnd(priW),
    chalk.bold('ASSIGNEE').padEnd(assigneeW),
    chalk.bold('LABELS'),
  ].join('  ');

  console.log(chalk.dim('─'.repeat(108)));
  console.log(header);
  console.log(chalk.dim('─'.repeat(108)));

  for (const t of tasks) {
    const statusColor = STATUS_COLORS[t.status] ?? 'white';
    const priColor = PRIORITY_COLORS[t.priority] ?? 'white';
    const assignee = t.assigned_to.type === 'unassigned'
      ? chalk.dim('—')
      : t.assigned_to.id.slice(0, 16);

    const row = [
      chalk.cyan(t.id.slice(0, idW - 2).padEnd(idW - 2)),
      truncate(t.title, titleW - 2).padEnd(titleW - 2),
      (chalk as unknown as Record<string, (s: string) => string>)[statusColor](t.status.padEnd(statusW - 2)),
      (chalk as unknown as Record<string, (s: string) => string>)[priColor](t.priority.padEnd(priW - 2)),
      String(assignee).padEnd(assigneeW - 2),
      t.labels.join(', ').slice(0, labelsW),
    ].join('  ');

    console.log(row);
  }

  console.log(chalk.dim('─'.repeat(108)));
  console.log(chalk.dim(`${tasks.length} task${tasks.length === 1 ? '' : 's'}`));
}

function truncate(s: string, len: number): string {
  return s.length > len ? s.slice(0, len - 1) + '…' : s;
}

function collect(val: string, prev: string[]): string[] {
  return [...prev, val];
}

interface ListOpts {
  status?: string;
  assignee?: string;
  label: string[];
  priority?: string;
  mine?: boolean;
  available?: boolean;
  folder?: string;
  format: string;
  json?: boolean;
  agentId?: string;
}
