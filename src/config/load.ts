import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import { z } from 'zod';

// ─── Schema ───────────────────────────────────────────────────────────────────

const KnownAgentSchema = z.object({
  id: z.string(),
  display: z.string(),
  color: z.string().default('cyan'),
});

export const ConfigSchema = z.object({
  version: z.literal(1).default(1),
  board: z.object({
    name: z.string().default('My Project'),
    columns: z.array(z.string()).default([
      'backlog', 'todo', 'in-progress', 'blocked', 'review', 'done',
    ]),
    wip_limits: z.record(z.number()).default({ 'in-progress': 5 }),
  }).default({}),

  git: z.object({
    auto_commit: z.boolean().default(true),
    commit_prefix: z.string().default('task:'),
    branch_aware: z.boolean().default(true),
  }).default({}),
  agents: z.object({
    known: z.array(KnownAgentSchema).default([]),
    require_run_id: z.boolean().default(false),
  }).default({}),
  notifications: z.object({
    on_block: z.array(z.string()).default([]),
    on_complete: z.array(z.string()).default([]),
  }).default({}),
});

export type Config = z.infer<typeof ConfigSchema>;
export type KnownAgent = z.infer<typeof KnownAgentSchema>;

// ─── Discovery ────────────────────────────────────────────────────────────────

function findConfigFile(startDir: string): string | null {
  let dir = startDir;
  for (let i = 0; i < 10; i++) {
    const candidate = path.join(dir, '.kora', 'config.yml');
    if (fs.existsSync(candidate)) return candidate;
    const parent = path.dirname(dir);
    if (parent === dir) break; // reached filesystem root
    dir = parent;
  }
  return null;
}

// ─── Singleton Cache ──────────────────────────────────────────────────────────

let _config: Config | null = null;
let _configCwd: string | null = null;

export function getConfig(cwd?: string): Config {
  const dir = cwd ?? process.cwd();
  if (_config && _configCwd === dir) return _config;

  const configPath = findConfigFile(dir);
  if (!configPath) {
    _config = ConfigSchema.parse({});
    _configCwd = dir;
    return _config;
  }

  try {
    const raw = yaml.load(fs.readFileSync(configPath, 'utf8'));
    const result = ConfigSchema.safeParse(raw);
    if (result.success) {
      _config = result.data;
    } else {
      process.stderr.write(
        `[kora] Invalid .kora/config.yml:\n${result.error.message}\n`
      );
      _config = ConfigSchema.parse({});
    }
  } catch (e) {
    _config = ConfigSchema.parse({});
  }

  _configCwd = dir;
  return _config;
}

export function resetConfigCache(): void {
  _config = null;
  _configCwd = null;
}

// ─── Default Template ─────────────────────────────────────────────────────────

export const DEFAULT_CONFIG_YAML = `# KORA Configuration
# See SPEC.md for full field reference

version: 1

board:
  name: "My Project"        # Display name in TUI header
  columns:                  # Kanban column order
    - backlog
    - todo
    - in-progress
    - blocked
    - review
    - done
  wip_limits:               # Max tasks per column (0 = unlimited)
    in-progress: 5


git:
  auto_commit: true         # Auto-commit every task change
  commit_prefix: "task:"    # Prefix for all task commits
  branch_aware: true        # Scope board to current branch

agents:
  known: []                 # Register known agents for display
  require_run_id: false     # Require --run-id for agent operations

notifications:
  on_block: []              # Webhooks called when task blocked
  on_complete: []           # Webhooks called when task done
`;

// ─── Agent Helpers ────────────────────────────────────────────────────────────

export function resolveActorType(
  id: string,
  config: Config,
): 'human' | 'agent' | 'ci' {
  if (config.agents.known.some(a => a.id === id)) return 'agent';
  if (id.startsWith('@')) return 'human';
  if (id.includes('ci') || id.includes('github') || id.includes('action')) return 'ci';
  return 'human';
}
