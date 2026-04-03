import React, { useEffect, useState, useRef } from 'react';
import { Box, Text } from 'ink';
import { useTheme } from './ThemeContext.js';
import { getRecentTaskCommits, type GitCommit } from '../core/git.js';

// ─── Types ────────────────────────────────────────────────────────────────────

interface ActivityEvent {
  id: string;
  at: string;
  action: string;
  taskId: string;
  actor: string;
  actorType: 'agent' | 'human' | 'ci';
  isNew?: boolean;
}

interface ActivityProps {
  width: number;
  height: number;
}

// ─── Commit Parsing ───────────────────────────────────────────────────────────

const ACTION_PATTERNS: Array<{ re: RegExp; label: string }> = [
  { re: /\bcreate[d]?\b/i,    label: 'created'   },
  { re: /\bupdate[d]?\b/i,    label: 'updated'   },
  { re: /\bcomplete[d]?\b/i,  label: 'completed' },
  { re: /\bdone\b/i,           label: 'completed' },
  { re: /\bclaim(ed)?\b/i,    label: 'claimed'   },
  { re: /\bblock(ed)?\b/i,    label: 'blocked'   },
  { re: /\bcomment(ed)?\b/i,  label: 'commented' },
];

const TASK_ID_RE = /\b(TASK-[A-Za-z0-9_-]+)\b/;

function parseCommit(c: GitCommit): ActivityEvent {
  const taskMatch = c.message.match(TASK_ID_RE);
  const taskId = taskMatch ? taskMatch[1]! : '';

  let label = 'updated';
  for (const { re, label: l } of ACTION_PATTERNS) {
    if (re.test(c.message)) { label = l; break; }
  }

  const isBot = /bot|action|ci|github-actions/i.test(c.author);
  const isAgent = /agent|claude|gpt|llm|cursor|copilot/i.test(c.author);
  const actorType: 'agent' | 'human' | 'ci' = isBot ? 'ci' : isAgent ? 'agent' : 'human';

  return {
    id: c.hash,
    at: c.date,
    action: label,
    taskId,
    actor: c.author,
    actorType,
  };
}

// ─── Relative age ─────────────────────────────────────────────────────────────

function relAgo(iso: string): string {
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0) return 'now';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  return `${Math.floor(h / 24)}d`;
}

// ─── Component ────────────────────────────────────────────────────────────────

const POLL_MS = 3000;

export const Activity = React.memo(({ width, height }: ActivityProps) => {
  const theme = useTheme();
  const [events, setEvents] = useState<ActivityEvent[]>([]);
  const [newIds, setNewIds] = useState<Set<string>>(new Set());
  const knownHashes = useRef<Set<string>>(new Set());

  const loadCommits = async (isInitial = false) => {
    try {
      const commits = await getRecentTaskCommits(isInitial ? 20 : 10);
      if (commits.length === 0) return;

      const parsed = commits.map(parseCommit);

      // Find genuinely new ones
      const fresh = parsed.filter(e => !knownHashes.current.has(e.id));
      if (fresh.length === 0 && !isInitial) return;

      fresh.forEach(e => knownHashes.current.add(e.id));

      setEvents(prev => {
        const all = [...fresh, ...prev].slice(0, 30);
        return all;
      });

      if (!isInitial && fresh.length > 0) {
        const freshIds = new Set(fresh.map(e => e.id));
        setNewIds(freshIds);
        setTimeout(() => setNewIds(new Set()), 2500);
      }
    } catch {
      // silent
    }
  };

  // Initial seed on mount
  useEffect(() => {
    loadCommits(true);
  }, []);

  // Poll every POLL_MS
  useEffect(() => {
    const id = setInterval(() => loadCommits(false), POLL_MS);
    return () => clearInterval(id);
  }, []);

  const visibleMax = height - 4;

  return (
    <Box
      flexDirection="column"
      width={width}
      height={height}
      borderStyle="single"
      borderColor={theme.colors.border}
      paddingX={1}
    >
      <Box marginBottom={1}>
        <Text color={theme.colors.textDim} dimColor={theme.isDim} bold>Activity</Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}> · git</Text>
      </Box>

      {events.length === 0 ? (
        <Box flexGrow={1} justifyContent="center" alignItems="center">
          <Text color={theme.colors.textDim} dimColor={theme.isDim} italic>Loading…</Text>
        </Box>
      ) : (
        <Box flexDirection="column" overflowY="hidden">
          {events.slice(0, visibleMax).map((evt) => (
            <ActivityRow
              key={evt.id}
              event={evt}
              isNew={newIds.has(evt.id)}
              width={width - 3}
            />
          ))}
        </Box>
      )}
    </Box>
  );
});

export default Activity;

// ─── Row ─────────────────────────────────────────────────────────────────────

function ActivityRow({
  event, isNew, width,
}: { event: ActivityEvent; isNew: boolean; width: number }) {
  const theme = useTheme();
  const actorColor = event.actorType === 'agent' ? theme.colors.agent : event.actorType === 'ci' ? theme.colors.ci : theme.colors.human;
  const icon = event.actorType === 'agent'
    ? theme.icons.agent
    : event.actorType === 'ci'
    ? theme.icons.ci
    : theme.icons.human;

  const actionColor: Record<string, string> = {
    created: theme.colors.success, completed: theme.colors.success, updated: theme.colors.accent,
    claimed: theme.colors.warning, blocked: theme.colors.blocked, commented: theme.colors.human,
  };
  const aColor = actionColor[event.action] ?? theme.colors.text;

  // Compact: [age] [icon] [action] [taskId]
  const taskStr = event.taskId ? ` ${event.taskId}` : '';
  const label = `${event.action}${taskStr}`.slice(0, width - 10);

  return (
    <Box gap={1}>
      {isNew && <Text color={theme.colors.accent}>•</Text>}
      {!isNew && <Text color={theme.colors.textDim} dimColor={theme.isDim}> </Text>}
      <Text color={theme.colors.textDim} dimColor={theme.isDim}>{relAgo(event.at).padStart(3)}</Text>
      <Text color={actorColor as any}>{icon}</Text>
      <Text color={aColor as any} wrap="truncate">{label}</Text>
    </Box>
  );
}
