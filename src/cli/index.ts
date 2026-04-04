#!/usr/bin/env node
import { Command } from 'commander';
import { createRequire } from 'module';
import { fileURLToPath } from 'url';
import path from 'path';
import fs from 'fs';

// ─── Version ──────────────────────────────────────────────────────────────────

function getVersion(): string {
  try {
    const __filename = fileURLToPath(import.meta.url);
    const __dirname = path.dirname(__filename);
    const pkgPath = path.join(__dirname, '..', '..', 'package.json');
    const pkg = JSON.parse(fs.readFileSync(pkgPath, 'utf8')) as { version: string };
    return pkg.version;
  } catch {
    return '1.0.0';
  }
}

// ─── Root Program ─────────────────────────────────────────────────────────────

export const program = new Command();

program
  .name('kora')
  .description('Git-native task management for humans and AI agents — Kora')
  .version(getVersion())
  .addHelpText('after', `
Examples:
  $ kora init                          Initialize in current repo
  $ kora create "Build auth flow" -p high --folder core
  $ kora list --available --format ids
  $ kora claim TASK-abc123 --agent-id claude-opus-4 --run-id run_1
  $ kora board                         Launch the TUI

Agent environment variables:
  KORA_AGENT_ID    Agent identity (e.g. "claude-opus-4")
  KORA_RUN_ID      Agent run/session ID (e.g. "run_abc123")
  NO_COLOR               Disable colors
`)
  .option('--project <dir>', 'Target project directory / tasks root');

// ─── Global Options ───────────────────────────────────────────────────────────
// These are parsed manually from process.argv before command dispatch.
// Commands access them via opts() or directly from env.

// ─── Lazy Command Imports ─────────────────────────────────────────────────────
// Dynamic imports keep startup fast; only the invoked command loads its deps.

const commands = [
  './commands/init.js',
  './commands/create.js',
  './commands/list.js',
  './commands/show.js',
  './commands/update.js',
  './commands/assign.js',
  './commands/claim.js',
  './commands/comment.js',
  './commands/block.js',
  './commands/unblock.js',
  './commands/handoff.js',
  './commands/complete.js',
  './commands/cancel.js',
  './commands/watch.js',
  './commands/board.js',
  './commands/stats.js',
  './commands/export.js',
  './commands/config.js',
  './commands/setup.js',
  './commands/knowledge.js',
];

async function main() {
  for (const cmd of commands) {
    try {
      const mod = await import(cmd) as { register: (p: Command) => void };
      if (typeof mod.register === 'function') mod.register(program);
    } catch {
      // Command file not yet implemented — skip gracefully
    }
  }

  program.parse(process.argv);
}

main().catch(err => {
  process.stderr.write(`Error: ${(err as Error).message}\n`);
  process.exit(1);
});
