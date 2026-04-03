import { type Command } from 'commander';
import chalk from 'chalk';
import yaml from 'js-yaml';
import path from 'path';
import { getTask } from '../../core/store.js';
import { formatRelative, formatDuration } from '../../core/time.js';
import type { Task, Comment } from '../../core/task.js';

const STATUS_BADGES: Record<string, string> = {
  backlog: chalk.gray('◌ backlog'),
  todo: chalk.blue('○ todo'),
  'in-progress': chalk.yellow('⟳ in-progress'),
  blocked: chalk.red('⛔ blocked'),
  review: chalk.magenta('◎ review'),
  done: chalk.green('✓ done'),
  cancelled: chalk.gray('✗ cancelled'),
};

const PRIORITY_ICONS: Record<string, string> = {
  critical: chalk.red('▲▲ critical'),
  high: chalk.yellow('▲ high'),
  medium: chalk.blue('◆ medium'),
  low: chalk.gray('▽ low'),
};

const COMMENT_ICONS: Record<string, string> = {
  comment: '💬',
  'status-change': '🔄',
  assignment: '👤',
  handoff: '🤝',
  system: '⚡',
};

export function register(program: Command): void {
  program
    .command('show <id>')
    .description('Show full task detail')
    .option('--format <fmt>', 'Output format: pretty|yaml|json|markdown', 'pretty')
    .option('--json', 'Shorthand for --format json')
    .action(async (id: string, opts: { format: string; json?: boolean }) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const task = await getTask(id, cwd);
      if (!task) {
        process.stderr.write(chalk.red(`Task ${id} not found\n`));
        process.exit(2);
      }

      const format = opts.json ? 'json' : opts.format;

      switch (format) {
        case 'json':
          console.log(JSON.stringify(task, null, 2));
          break;
        case 'yaml':
          console.log(yaml.dump(task, { lineWidth: 100 }));
          break;
        case 'markdown':
          console.log(renderMarkdown(task));
          break;
        default:
          renderPretty(task);
      }
    });
}

function renderPretty(task: Task): void {
  const width = Math.min(process.stdout.columns || 80, 100);
  const line = chalk.dim('─'.repeat(width));

  // Header
  console.log('');
  console.log(chalk.bold.cyan(`  ${task.id}`) + '  ' + chalk.bold.white(task.title));
  console.log(`  ${STATUS_BADGES[task.status] ?? task.status}  ${PRIORITY_ICONS[task.priority] ?? task.priority}`);
  console.log(line);

  // Metadata
  const assignee = task.assigned_to.type === 'unassigned'
    ? chalk.dim('unassigned')
    : `${task.assigned_to.type === 'agent' ? '⬡' : '◉'} ${task.assigned_to.id}`;

  console.log(`  ${chalk.dim('Assignee:')}  ${assignee}`);
  console.log(`  ${chalk.dim('Created:')}   ${formatRelative(task.created_at)} by ${task.created_by.id}`);
  if (task.estimate) {
    console.log(`  ${chalk.dim('Estimate:')}  ${task.estimate}`);
  }
  if (task.due_at) {
    console.log(`  ${chalk.dim('Due:')}       ${formatRelative(task.due_at)}`);
  }
  if (task.labels.length > 0) {
    console.log(`  ${chalk.dim('Labels:')}    ${task.labels.map(l => chalk.cyan(`[${l}]`)).join(' ')}`);
  }
  if (task.depends_on.length > 0) {
    console.log(`  ${chalk.dim('Depends:')}   ${task.depends_on.join(', ')}`);
  }

  // Description
  if (task.description) {
    console.log(line);
    console.log(chalk.bold('\n  Description\n'));
    task.description.split('\n').forEach(l => console.log(`  ${l}`));
  }

  // Time tracking
  const tt = task.time_tracking;
  if (tt.total_seconds > 0 || tt.started_at) {
    console.log(line);
    console.log(chalk.bold('\n  Time Tracking\n'));
    if (tt.total_seconds > 0) {
      console.log(`  Total: ${chalk.yellow(formatDuration(tt.total_seconds))}`);
    }
    if (tt.started_at) console.log(`  Started: ${formatRelative(tt.started_at)}`);
    if (tt.completed_at) console.log(`  Completed: ${formatRelative(tt.completed_at)}`);
  }

  // Context handoff block
  if (task.context_handoff) {
    const h = task.context_handoff;
    console.log(line);
    console.log('');
    console.log(chalk.bgHex('#1a2a1a').bold('  🤝 Context Handoff  ') + chalk.dim(` by ${h.written_by.id} (${formatRelative(h.written_at)})`));
    console.log(chalk.dim('  ┌' + '─'.repeat(width - 4) + '┐'));
    console.log(`  │ ${chalk.bold('Progress:')} ${h.progress_pct}%`);
    console.log(`  │ ${chalk.bold('Done:')} ${h.summary}`);
    console.log(`  │ ${chalk.bold('Next:')} ${h.next_steps}`);
    if (h.blocked_on) console.log(`  │ ${chalk.red('Blocked on:')} ${h.blocked_on}`);
    if (h.files_touched.length > 0) {
      console.log(`  │ ${chalk.dim('Files:')} ${h.files_touched.join(', ')}`);
    }
    console.log(chalk.dim('  └' + '─'.repeat(width - 4) + '┘'));
  }

  // Comments
  if (task.comments.length > 0) {
    console.log(line);
    console.log(chalk.bold('\n  Comments\n'));
    for (const c of task.comments) {
      renderComment(c);
    }
  }

  console.log('');
}

function renderComment(c: Comment): void {
  const icon = COMMENT_ICONS[c.type] ?? '•';
  const actor = c.author.type === 'agent' ? `⬡ ${c.author.id}` : `◉ ${c.author.id}`;
  const color = c.author.type === 'agent' ? chalk.yellow : chalk.blue;

  console.log(`  ${icon} ${color(actor)}  ${chalk.dim(formatRelative(c.at))}`);
  c.body.split('\n').forEach(l => console.log(`    ${l}`));
  console.log('');
}

function renderMarkdown(task: Task): string {
  const lines: string[] = [
    `# ${task.title}`,
    '',
    `**ID:** ${task.id} | **Status:** ${task.status} | **Priority:** ${task.priority}`,
    '',
    `**Assignee:** ${task.assigned_to.id || 'unassigned'}  `,
    `**Created:** ${task.created_at} by ${task.created_by.id}  `,
    task.estimate ? `**Estimate:** ${task.estimate}  ` : '',
    task.labels.length > 0 ? `**Labels:** ${task.labels.join(', ')}  ` : '',
    '',
  ];

  if (task.description) {
    lines.push('## Description', '', task.description, '');
  }

  if (task.context_handoff) {
    const h = task.context_handoff;
    lines.push('## Handoff', '', `Progress: ${h.progress_pct}%`, '', `**Done:** ${h.summary}`, '', `**Next:** ${h.next_steps}`, '');
  }

  if (task.comments.length > 0) {
    lines.push('## Comments', '');
    for (const c of task.comments) {
      lines.push(`### ${COMMENT_ICONS[c.type] ?? '•'} ${c.author.id} — ${c.at}`, '', c.body, '');
    }
  }

  return lines.filter(l => l !== null).join('\n');
}
