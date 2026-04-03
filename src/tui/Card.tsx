import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import type { Task } from '../core/task.js';
import { useTheme } from './ThemeContext.js';
import { formatDuration } from '../core/time.js';

// ─── Props ────────────────────────────────────────────────────────────────────

interface CardProps {
  task: Task;
  isSelected: boolean;
  width: number;
  showProject: boolean;
  compact?: boolean;
  isEditingTitle?: boolean;
  editingTitle?: string;
  onEditingTitleChange?: (val: string) => void;
  onEditingTitleSubmit?: (val: string) => void;
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function truncate(s: string, max: number): string {
  if (max <= 0) return '';
  return s.length > max ? s.slice(0, max - 1) + '…' : s;
}

function renderProgress(pct: number, width: number): string {
  const w = Math.max(1, width);
  const filled = Math.round((pct / 100) * w);
  const empty = w - filled;
  return '▇'.repeat(filled) + '░'.repeat(empty);
}

/** Relative age from an ISO date string. Returns a short string like "2h", "3d", "just now". */
function relAge(iso?: string): string {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  if (diff < 0) return 'now';
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'now';
  if (m < 60) return `${m}m`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h`;
  const d = Math.floor(h / 24);
  if (d < 30) return `${d}d`;
  return `${Math.floor(d / 30)}mo`;
}

/** Priority left accent — 2 chars wide, colored by priority */
const PRIORITY_ACCENT: Record<string, { char: string; color: string }> = {
  critical: { char: '▐', color: 'red' },
  high:     { char: '▐', color: 'yellow' },
  medium:   { char: '▐', color: 'blue' },
  low:      { char: '▐', color: 'gray' },
};

function assigneeIcon(type: string, color: string, isDim: boolean, textDimColor: string): React.ReactElement {
  const icon = type === 'agent' ? '⬡' : type === 'human' ? '◉' : '○';
  return <Text color={color} dimColor={isDim}>{icon}</Text>;
}

// ─── Card (Normal) ────────────────────────────────────────────────────────────

export const Card = React.memo(({
  task, isSelected, width, showProject,
  compact = false,
  isEditingTitle, editingTitle, onEditingTitleChange, onEditingTitleSubmit,
}: CardProps) => {
  const theme = useTheme();
  const assigneeType = task.assigned_to.type;
  const actorColor = theme.actorColor(assigneeType as 'human' | 'agent' | 'ci' | 'unassigned');
  const accentColor = theme.priorityBorderColors[task.priority] ?? theme.colors.textDim;
  const accentChar = '▐';

  const age = relAge(task.updated_at ?? task.created_at);
  const commentCount = task.comments?.length ?? 0;
  const hasDeps = (task.depends_on?.length ?? 0) > 0;
  const pct = task.context_handoff?.progress_pct ?? null;
  const seconds = task.time_tracking?.total_seconds ?? 0;

  // ── Compact mode: 1-line card ──────────────────────────────────────────────
  if (compact) {
    const titleWidth = width - 20; // id + dot + age
    return (
      <Box>
        <Text color={accentColor as any}>{'● '}</Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{truncate(task.id, 12).padEnd(12)} </Text>
        <Text color={isSelected ? theme.colors.accent : theme.colors.text} bold={isSelected}>
          {truncate(task.title, titleWidth)}
        </Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{' ' + age}</Text>
      </Box>
    );
  }

  // ── Normal card ────────────────────────────────────────────────────────────
  // Layout: [accent][content]
  // Content inner width = width - 2 (accent) - 2 (padding) - 2 (border)
  const inner = width - 6;

  return (
    <Box
      flexDirection="row"
      borderStyle={isSelected ? 'bold' : 'single'}
      borderColor={isSelected ? theme.colors.borderActive : theme.colors.border}
      marginBottom={0}
    >
      {/* Left priority accent */}
      <Box flexDirection="column" justifyContent="flex-start" paddingY={0}>
        <Text color={accentColor as any}>{accentChar}</Text>
        <Text color={accentColor as any}>{accentChar}</Text>
        <Text color={accentColor as any}>{accentChar}</Text>
      </Box>

      {/* Card body */}
      <Box flexDirection="column" flexGrow={1} paddingX={1}>

        {/* Row 1: Task ID (dim, small, left) + assignee icon + project pill (dim, right) */}
        <Box justifyContent="space-between">
          <Box gap={1}>
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>{truncate(task.id, 12)}</Text>
            {assigneeIcon(assigneeType, actorColor, theme.isDim, theme.colors.textDim)}
          </Box>
          {showProject && task._project && (
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>{`[${truncate(task._project, 10)}]`}</Text>
          )}
        </Box>

        {/* Row 2: Title — LARGE, BOLD, dominant element */}
        <Box marginY={0}>
          {isEditingTitle ? (
            <Box borderStyle="single" borderColor={theme.colors.warning} paddingX={1} flexGrow={1}>
              <TextInput
                focus={true}
                value={editingTitle ?? ''}
                onChange={onEditingTitleChange ?? (() => {})}
                onSubmit={onEditingTitleSubmit ?? (() => {})}
              />
            </Box>
          ) : (
            <Text
              color={isSelected ? theme.colors.accent : theme.colors.text}
              bold
              wrap="truncate"
            >
              {truncate(task.title, inner)}
            </Text>
          )}
        </Box>

        {/* Row 3: Labels */}
        {task.labels.length > 0 && (
          <Box>
            <Text color={theme.colors.accent} dimColor={theme.isDim}>
              {task.labels.slice(0, 3).map(l => `[${l}]`).join(' ').slice(0, inner)}
            </Text>
          </Box>
        )}

        {/* Row 4: Progress bar */}
        {pct !== null && (
          <Box>
            <Text color={pct >= 80 ? theme.colors.success : pct >= 40 ? theme.colors.warning : theme.colors.textDim}>
              {renderProgress(pct, Math.max(4, Math.floor(inner * 0.55)))}
            </Text>
            <Text color={theme.colors.textDim} dimColor={theme.isDim}> {pct}%</Text>
          </Box>
        )}

        {/* Row 5: Footer — icons (deps, comments, time) + age */}
        <Box justifyContent="space-between">
          <Box gap={1}>
            {hasDeps && <Text color={theme.colors.textDim} dimColor={theme.isDim}>⬡ </Text>}
            {commentCount > 0 && <Text color={theme.colors.textDim} dimColor={theme.isDim}>💬 {commentCount}</Text>}
            {seconds > 0 && <Text color={theme.colors.textDim} dimColor={theme.isDim}>◷ {formatDuration(seconds)}</Text>}
            {task.spawned_from && <Text color={theme.colors.textDim} dimColor={theme.isDim}>↳ </Text>}
          </Box>
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>{age}</Text>
        </Box>

      </Box>
    </Box>
  );
});

export default Card;
