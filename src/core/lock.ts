import fs from 'fs';
import path from 'path';

// ─── Constants ────────────────────────────────────────────────────────────────

const LOCK_TTL_MS = 30_000; // 30 seconds

// ─── Types ────────────────────────────────────────────────────────────────────

interface LockFile {
  agentId: string;
  runId: string;
  lockedAt: string;
  expiresAt: string;
}

export type LockResult =
  | { success: true }
  | { success: false; conflict: true; claimedBy: string };

// ─── Path Helpers ─────────────────────────────────────────────────────────────

function getLocksDir(tasksDir?: string): string {
  return path.join(tasksDir ?? path.join(process.cwd(), '.kora', 'tasks'), '.locks');
}

function getLockPath(taskId: string, tasksDir?: string): string {
  return path.join(getLocksDir(tasksDir), `${taskId}.lock`);
}

// ─── Lock Operations ──────────────────────────────────────────────────────────

export async function acquireLock(
  taskId: string,
  agentId: string,
  runId: string,
  tasksDir?: string,
): Promise<LockResult> {
  const locksDir = getLocksDir(tasksDir);
  fs.mkdirSync(locksDir, { recursive: true });

  // Clear stale locks before attempting
  await clearStaleLocks(tasksDir);

  const lockPath = getLockPath(taskId, tasksDir);

  if (fs.existsSync(lockPath)) {
    try {
      const existing = JSON.parse(fs.readFileSync(lockPath, 'utf8')) as LockFile;
      if (existing.agentId !== agentId) {
        return { success: false, conflict: true, claimedBy: existing.agentId };
      }
    } catch {
      // Corrupt lock: remove it and proceed
      try { fs.unlinkSync(lockPath); } catch { /* ignore */ }
    }
  }

  const now = new Date();
  const lockData: LockFile = {
    agentId,
    runId,
    lockedAt: now.toISOString(),
    expiresAt: new Date(now.getTime() + LOCK_TTL_MS).toISOString(),
  };

  fs.writeFileSync(lockPath, JSON.stringify(lockData, null, 2), 'utf8');
  return { success: true };
}

export function releaseLock(taskId: string, tasksDir?: string): void {
  const lockPath = getLockPath(taskId, tasksDir);
  try { if (fs.existsSync(lockPath)) fs.unlinkSync(lockPath); } catch { /* ignore */ }
}

export async function clearStaleLocks(tasksDir?: string): Promise<number> {
  const locksDir = getLocksDir(tasksDir);
  if (!fs.existsSync(locksDir)) return 0;

  const files = fs.readdirSync(locksDir);
  let cleared = 0;
  const now = Date.now();

  for (const file of files) {
    if (!file.endsWith('.lock')) continue;
    const lockPath = path.join(locksDir, file);
    try {
      const data = JSON.parse(fs.readFileSync(lockPath, 'utf8')) as LockFile;
      if (new Date(data.expiresAt).getTime() < now) {
        fs.unlinkSync(lockPath);
        cleared++;
      }
    } catch {
      try { fs.unlinkSync(lockPath); cleared++; } catch { /* ignore */ }
    }
  }

  return cleared;
}

export async function isLocked(
  taskId: string,
  tasksDir?: string,
): Promise<{ locked: boolean; by?: string }> {
  await clearStaleLocks(tasksDir);
  const lockPath = getLockPath(taskId, tasksDir);
  if (!fs.existsSync(lockPath)) return { locked: false };
  try {
    const data = JSON.parse(fs.readFileSync(lockPath, 'utf8')) as LockFile;
    return { locked: true, by: data.agentId };
  } catch {
    return { locked: false };
  }
}
