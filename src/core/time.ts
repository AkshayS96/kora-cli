import { formatDistanceToNow } from 'date-fns';
import type { TimeTracking, Session } from './task.js';

// ─── Session Management ───────────────────────────────────────────────────────

export function startSession(tracking: TimeTracking, actor: string): TimeTracking {
  const now = new Date().toISOString();
  const session: Session = { started: now, actor };
  return {
    ...tracking,
    started_at: tracking.started_at ?? now,
    paused_at: null,
    sessions: [...tracking.sessions, session],
  };
}

export function pauseSession(tracking: TimeTracking): TimeTracking {
  const now = new Date().toISOString();
  const sessions = closeOpenSession(tracking.sessions, now);
  return {
    ...tracking,
    paused_at: now,
    sessions,
    total_seconds: computeTotalSeconds(sessions),
  };
}

export function completeSession(tracking: TimeTracking): TimeTracking {
  const now = new Date().toISOString();
  const sessions = closeOpenSession(tracking.sessions, now);
  return {
    ...tracking,
    completed_at: now,
    sessions,
    total_seconds: computeTotalSeconds(sessions),
  };
}

function closeOpenSession(sessions: Session[], endTime: string): Session[] {
  return sessions.map((s, i) =>
    i === sessions.length - 1 && !s.ended ? { ...s, ended: endTime } : s
  );
}

// ─── Computation ──────────────────────────────────────────────────────────────

export function computeTotalSeconds(sessions: Session[]): number {
  return sessions.reduce((total, s) => {
    if (!s.ended) return total;
    return total + Math.floor(
      (new Date(s.ended).getTime() - new Date(s.started).getTime()) / 1000
    );
  }, 0);
}

// ─── Formatting ───────────────────────────────────────────────────────────────

export function formatRelative(iso: string): string {
  try {
    return formatDistanceToNow(new Date(iso), { addSuffix: true });
  } catch {
    return iso;
  }
}

export function formatDuration(seconds: number): string {
  if (seconds <= 0) return '0m';
  if (seconds < 60) return `${seconds}s`;
  const hours = Math.floor(seconds / 3600);
  const mins = Math.floor((seconds % 3600) / 60);
  if (hours === 0) return `${mins}m`;
  if (mins === 0) return `${hours}h`;
  return `${hours}h ${mins}m`;
}

export function parseEstimate(estimate: string): number {
  const match = estimate.trim().match(/^(\d+(?:\.\d+)?)\s*([mhd])$/i);
  if (!match) return 0;
  const value = parseFloat(match[1]!);
  switch (match[2]!.toLowerCase()) {
    case 'm': return Math.round(value * 60);
    case 'h': return Math.round(value * 3600);
    case 'd': return Math.round(value * 8 * 3600); // 8h work day
    default: return 0;
  }
}

export function defaultTimeTracking(): TimeTracking {
  return {
    started_at: null,
    paused_at: null,
    completed_at: null,
    sessions: [],
    total_seconds: 0,
  };
}
