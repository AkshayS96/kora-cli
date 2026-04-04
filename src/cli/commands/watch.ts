import { type Command } from 'commander';
import chalk from 'chalk';
import chokidar from 'chokidar';
import path from 'path';
import { getTask, getTasksDir } from '../../core/store.js';
import type { TaskEvent } from '../../core/store.js';

export function register(program: Command): void {
  program
    .command('watch')
    .description('Watch .kora/tasks/ for changes and stream events as NDJSON')
    .option('--format <fmt>', 'Output format: json|pretty', 'json')
    .option('--filter <events>', 'Filter event types (comma-separated)')
    .action((opts: WatchOpts) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const tasksDir = getTasksDir(cwd);
      const filterTypes = opts.filter ? opts.filter.split(',') : null;

      if (!process.stdout.isTTY || opts.format === 'json') {
        process.stderr.write(`Watching ${tasksDir}...\n`);
      } else {
        console.log(chalk.cyan('👁  Watching') + chalk.dim(` ${tasksDir}`));
        console.log(chalk.dim('Press Ctrl+C to exit\n'));
      }

      const watcher = chokidar.watch(path.join(tasksDir, '**/*.yml'), {
        ignored: [path.join(tasksDir, '.locks/**'), /\.tmp$/],
        persistent: true,
        ignoreInitial: true,
        usePolling: false,
        awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 },
      });

      const emit = async (eventType: string, filePath: string) => {
        const id = path.basename(filePath, '.yml').split('-')[0] ?? 'unknown';
        const task = await getTask(id, cwd).catch(() => null);

        const event: TaskEvent = {
          event: (eventType === 'add' ? 'task.created' : 'task.updated') as TaskEvent['event'],
          id: task?.id ?? id,
          title: task?.title,
          status: task?.status,
          at: new Date().toISOString(),
          actor: task?.assigned_to.id,
        };

        if (filterTypes && !filterTypes.includes(event.event)) return;

        if (opts.format === 'pretty') {
          const icon = task?.assigned_to.type === 'agent' ? chalk.yellow('⬡') : chalk.blue('◉');
          const statusColor = task?.status === 'done' ? chalk.green : task?.status === 'blocked' ? chalk.red : chalk.yellow;
          console.log(
            chalk.dim(new Date().toLocaleTimeString()) + '  ' +
            icon + '  ' +
            chalk.cyan(event.id) + '  ' +
            statusColor(task?.status ?? '?') + '  ' +
            chalk.dim(task?.title?.slice(0, 40) ?? '')
          );
        } else {
          process.stdout.write(JSON.stringify(event) + '\n');
        }
      };

      watcher.on('add', fp => emit('add', fp));
      watcher.on('change', fp => emit('change', fp));

      process.on('SIGINT', () => {
        watcher.close();
        process.exit(0);
      });
    });
}

interface WatchOpts { format: string; filter?: string; }
