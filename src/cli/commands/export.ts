import { type Command } from 'commander';
import chalk from 'chalk';
import fs from 'fs';
import path from 'path';
import { listTasks } from '../../core/store.js';
import type { Task, Status } from '../../core/task.js';

export function register(program: Command): void {
  program
    .command('export')
    .description('Export the task board to CSV, JSON, or Markdown')
    .option('--format <fmt>', 'Output format: csv|json|markdown', 'json')
    .option('--output <file>', 'Write to file (default: stdout)')
    .option('--status <status>', 'Filter by status before export')
    .option('--folder <folder>', 'Limit to specific subfolder')
    .action(async (opts: ExportOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      let tasks = await listTasks({
        status: opts.status as Status | undefined,
        folder: opts.folder,
      }, cwd);

      let output: string;

      switch (opts.format) {
        case 'csv':   output = toCsv(tasks); break;
        case 'markdown': output = toMarkdown(tasks); break;
        default:      output = JSON.stringify(tasks, null, 2);
      }

      if (opts.output) {
        fs.writeFileSync(opts.output, output, 'utf8');
        console.log(chalk.green('✓') + ` Exported ${tasks.length} tasks to ${opts.output}`);
      } else {
        process.stdout.write(output + '\n');
      }
    });
}

function toCsv(tasks: Task[]): string {
  const headers = ['id', 'title', 'status', 'priority', 'assignee', 'labels', 'estimate', 'created_at', 'updated_at', 'total_seconds'];
  const rows = tasks.map(t => [
    t.id, t.title, t.status, t.priority,
    t.assigned_to.id,
    t.labels.join('|'),
    t.estimate ?? '',
    t.created_at, t.updated_at,
    String(t.time_tracking.total_seconds),
  ].map(v => `"${String(v).replace(/"/g, '""')}"`).join(','));
  return [headers.join(','), ...rows].join('\n');
}

function toMarkdown(tasks: Task[]): string {
  const byStatus = new Map<string, Task[]>();
  for (const t of tasks) {
    if (!byStatus.has(t.status)) byStatus.set(t.status, []);
    byStatus.get(t.status)!.push(t);
  }

  const lines: string[] = ['# Task Board Export', '', `Generated: ${new Date().toISOString()}`, ''];
  for (const [status, group] of byStatus) {
    lines.push(`## ${status.toUpperCase()} (${group.length})`, '');
    lines.push('| ID | Title | Priority | Assignee | Labels |');
    lines.push('|---|---|---|---|---|');
    for (const t of group) {
      lines.push(`| ${t.id} | ${t.title} | ${t.priority} | ${t.assigned_to.id || '—'} | ${t.labels.join(', ')} |`);
    }
    lines.push('');
  }
  return lines.join('\n');
}

interface ExportOpts { format: string; output?: string; status?: string; folder?: string; }
