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

/** Format a timestamp as HH:MM:SS */
function formatTime(iso?: string): string {
  if (!iso) return '';
  const d = new Date(iso);
  return d.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
}



// ─── Card (Normal) ────────────────────────────────────────────────────────────

export const Card = React.memo(({
  task, isSelected, width, showProject,
  compact = false,
  isEditingTitle, editingTitle, onEditingTitleChange, onEditingTitleSubmit,
}: CardProps) => {
  const theme = useTheme();

  const timestamp = formatTime(task._mtime ?? task.updated_at ?? task.created_at);
  const pct = task.context_handoff?.progress_pct ?? null;
  const inner = width - 4;

  const priorityColor = theme.colors[task.priority as keyof typeof theme.colors] || theme.colors.textDim;
  const actorIcon = task.assigned_to.type === 'agent' ? theme.icons.agent : theme.icons.human;
  const actorColor = theme.actorColor(task.assigned_to.type as any);

  // ── Compact mode: 1-line card ──────────────────────────────────────────────
  if (compact) {
    return (
      <Box paddingX={1} backgroundColor={isSelected ? theme.colors.bgActive : undefined}>
        <Text color={isSelected ? theme.colors.textActive : priorityColor} bold>
          {task.priority[0].toUpperCase()}
        </Text>
        <Text color={isSelected ? theme.colors.textActive : theme.colors.text} bold={isSelected} wrap="truncate">
          {' ' + truncate(task.title, width - 20)}
        </Text>
        <Box flexGrow={1} />
        <Text color={isSelected ? theme.colors.textActive : theme.colors.textDim} dimColor={theme.isDim}>{timestamp}</Text>
      </Box>
    );
  }

  // ── Normal card ───────────────────────────────────────────────────────────
  const borderColor = isSelected ? theme.colors.borderActive : theme.colors.border;

  return (
    <Box
      flexDirection="column"
      borderStyle="round"
      borderColor={borderColor}
      paddingX={1}
      marginBottom={0}
      backgroundColor={isSelected ? theme.colors.bgDim : undefined}
    >
      {/* Row 1: Priority + ID + Actor */}
      <Box justifyContent="space-between">
        <Box gap={1}>
          <Text color={priorityColor} bold>[{task.priority.toUpperCase()}]</Text>
          <Text color={isSelected ? theme.colors.accent : theme.colors.textDim}>
            {task.id}
          </Text>
        </Box>
        <Box gap={1}>
          <Text color={actorColor}>{actorIcon}</Text>
          <Text color={theme.colors.textDim}>{timestamp}</Text>
        </Box>
      </Box>

      {/* Row 2: Title */}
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
            wrap="wrap"
          >
            {truncate(task.title, inner * 2)}
          </Text>
        )}
      </Box>

      {/* Row 3: Metadata & Labels */}
      <Box justifyContent="space-between" alignItems="flex-end" marginTop={0}>
        <Box gap={1}>
          {task.labels.length > 0 && (
            <Text color={theme.colors.todo} dimColor={theme.isDim}>
              {task.labels.slice(0, 2).map(l => `#${l}`).join(' ')}
            </Text>
          )}
          {showProject && task._project && (
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>
              @{truncate(task._project, 10)}
            </Text>
          )}
        </Box>
        
        {pct !== null && (
          <Box gap={1}>
            <Text color={theme.colors.textDim}>{pct}%</Text>
            <Text color={pct >= 80 ? theme.colors.success : theme.colors.warning}>
              {renderProgress(pct, 8)}
            </Text>
          </Box>
        )}
      </Box>
    </Box>
  );
});

export default Card;
