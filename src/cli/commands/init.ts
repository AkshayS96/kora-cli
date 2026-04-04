import { type Command } from 'commander';
import fs from 'fs';
import path from 'path';
import chalk from 'chalk';
import { getTasksDir } from '../../core/store.js';
import { DEFAULT_CONFIG_YAML } from '../../config/load.js';

export function register(program: Command): void {
  program
    .command('init')
    .description('Initialize .kora/tasks/ directory and .kora/config.yml in current repo')
    .option('--name <name>', 'Board name for config.yml')
    .option('--force', 'Overwrite existing config.yml')
    .action((opts: { name?: string; force?: boolean }) => {
      const globalOpts = program.opts();
      const cwd = globalOpts.project ? path.resolve(globalOpts.project) : process.cwd();
      const tasksDir = getTasksDir(cwd);
      const locksDir = path.join(tasksDir, '.locks');
      const gitkeep = path.join(tasksDir, '.gitkeep');
      const configPath = path.join(cwd, '.kora', 'config.yml');
      const gitignorePath = path.join(cwd, '.gitignore');

      // Create .kora/tasks/ and .kora/tasks/.locks/
      fs.mkdirSync(tasksDir, { recursive: true });
      fs.mkdirSync(locksDir, { recursive: true });
      if (!fs.existsSync(gitkeep)) fs.writeFileSync(gitkeep, '', 'utf8');

      // Create .kora/config.yml
      if (!fs.existsSync(configPath) || opts.force) {
        let config = DEFAULT_CONFIG_YAML;
        if (opts.name) {
          config = config.replace('"My Project"', `"${opts.name}"`);
        }
        fs.writeFileSync(configPath, config, 'utf8');
        console.log(chalk.green('✓') + ' Created .kora/config.yml');
      } else {
        console.log(chalk.dim('  .kora/config.yml already exists (use --force to overwrite)'));
      }

      // Update .gitignore
      const gitignoreEntry = '.kora/tasks/.locks/';
      if (fs.existsSync(gitignorePath)) {
        const current = fs.readFileSync(gitignorePath, 'utf8');
        if (!current.includes(gitignoreEntry)) {
          fs.appendFileSync(gitignorePath, `\n# Agentboard lock files\n${gitignoreEntry}\n`);
          console.log(chalk.green('✓') + ' Updated .gitignore');
        }
      } else {
        fs.writeFileSync(gitignorePath, `# Agentboard lock files\n${gitignoreEntry}\n`, 'utf8');
        console.log(chalk.green('✓') + ' Created .gitignore');
      }

      console.log(chalk.green('✓') + ` Created .kora/tasks/ at ${chalk.dim(tasksDir)}`);
      console.log('');
      console.log(chalk.bold('Next steps:'));
      console.log(chalk.dim('  task create "My first task"'));
      console.log(chalk.dim('  task board'));
    });
}
