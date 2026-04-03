import { Command } from 'commander';
import { setUserTheme, getUserConfig } from '../../config/user.js';

export function register(program: Command) {
  const config = program
    .command('config')
    .description('Manage global user configuration');

  config
    .command('theme')
    .argument('[name]', 'Theme name (default, bright, neon, mono)')
    .description('Get or set the visual theme')
    .action((name) => {
      const current = getUserConfig();
      if (!name) {
        process.stdout.write(`Current theme: ${current.ui.theme}\n`);
        return;
      }

      const valid = ['default', 'bright', 'neon', 'mono'];
      if (!valid.includes(name)) {
        process.stderr.write(`Invalid theme: ${name}. Valid options: ${valid.join(', ')}\n`);
        process.exit(1);
      }

      setUserTheme(name as any);
      process.stdout.write(`Theme set to: ${name}\n`);
    });
}
