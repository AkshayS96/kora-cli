import { type Command } from 'commander';
import chalk from 'chalk';
import path from 'path';
import { listTasks } from '../../core/store.js';
import { formatDuration } from '../../core/time.js';
import { getConfig } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('stats')
    .description('Print board statistics and metrics')
    .option('--format <fmt>', 'Output format: table|json', 'table')
    .option('--period <period>', 'Velocity period: 7d|30d|all', '7d')
    .option('--assignee <id>', 'Scope to specific assignee')
    .option('--json', 'Shorthand for --format json')
    .action(async (opts: StatsOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const config = getConfig();
      const format = opts.json ? 'json' : opts.format;
      let tasks = await listTasks(undefined, cwd);
      if (opts.assignee) tasks = tasks.filter(t => t.assigned_to.id === opts.assignee);

      // By status
      const byStatus: Record<string, number> = {};
      for (const t of tasks) {
        byStatus[t.status] = (byStatus[t.status] ?? 0) + 1;
      }

      // By assignee
      const byAssignee: Record<string, { open: number; done: number; blocked: number }> = {};
      for (const t of tasks) {
        const a = t.assigned_to.id || 'unassigned';
        if (!byAssignee[a]) byAssignee[a] = { open: 0, done: 0, blocked: 0 };
        if (t.status === 'done') byAssignee[a]!.done++;
        else if (t.status === 'blocked') byAssignee[a]!.blocked++;
        else byAssignee[a]!.open++;
      }

      // Total time
      const totalSeconds = tasks.reduce((s, t) => s + (t.time_tracking.total_seconds ?? 0), 0);

      // Velocity
      const periodDays = opts.period === '30d' ? 30 : opts.period === 'all' ? 365 : 7;
      const cutoff = new Date(Date.now() - periodDays * 86400_000).toISOString();
      const doneTasks = tasks.filter(t => t.status === 'done' && t.time_tracking.completed_at && t.time_tracking.completed_at > cutoff);
      const velocity = doneTasks.length / periodDays;

      // WIP
      const inProgress = tasks.filter(t => t.status === 'in-progress').length;
      const wipLimit = config.board.wip_limits['in-progress'] ?? 5;
      const blocked = tasks.filter(t => t.status === 'blocked');

      const stats = {
        total: tasks.length,
        by_status: byStatus,
        by_assignee: byAssignee,
        total_time: { seconds: totalSeconds, formatted: formatDuration(totalSeconds) },
        velocity: { tasks_per_day: Math.round(velocity * 100) / 100, period: opts.period },
        wip: { current: inProgress, limit: wipLimit, exceeded: inProgress > wipLimit },
        blocked: { count: blocked.length, ids: blocked.map(t => t.id) },
      };

      if (format === 'json') {
        console.log(JSON.stringify(stats, null, 2));
        return;
      }

      // Table output
      console.log(chalk.bold('\n  Task Board Statistics\n'));
      console.log(chalk.dim('  Status Breakdown'));
      for (const [status, count] of Object.entries(byStatus)) {
        console.log(`    ${status.padEnd(14)} ${chalk.yellow(String(count).padStart(4))}`);
      }

      console.log(chalk.dim('\n  Time Tracked'));
      console.log(`    Total: ${chalk.yellow(formatDuration(totalSeconds))}`);

      console.log(chalk.dim('\n  Velocity'));
      console.log(`    ${doneTasks.length} tasks done in last ${opts.period} → ${chalk.yellow(velocity.toFixed(1))} tasks/day`);

      console.log(chalk.dim('\n  WIP'));
      const wipColor = inProgress > wipLimit ? chalk.red : chalk.green;
      console.log(`    In-progress: ${wipColor(`${inProgress}/${wipLimit}`)}`);

      if (blocked.length > 0) {
        console.log(chalk.dim('\n  Blocked'));
        console.log(`    ${chalk.red(String(blocked.length))} task${blocked.length !== 1 ? 's' : ''}: ${blocked.map(t => t.id).join(', ')}`);
      }
      console.log('');
    });
}

interface StatsOpts { format: string; period: string; assignee?: string; json?: boolean; }
