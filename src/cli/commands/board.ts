import { type Command } from 'commander';

export function register(program: Command): void {
  program
    .command('board', { isDefault: true })
    .description('Launch the interactive TUI kanban board')
    .action(async () => {
      const opts = program.opts();
      const targetDirectory = opts.project;

      const { render } = await import('ink');
      const React = (await import('react')).default;
      const { default: App } = await import('../../tui/App.js');

      if (process.stdout.isTTY) {
        process.stdout.write('\x1b[?1049h');
      }

      try {
        const { waitUntilExit } = render(React.createElement(App, { targetDirectory }));
        await waitUntilExit();
      } finally {
        if (process.stdout.isTTY) {
          process.stdout.write('\x1b[?1049l');
        }
      }
    });
}
