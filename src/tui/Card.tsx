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

  // ── Compact mode: 1-line card ──────────────────────────────────────────────
  if (compact) {
    const titleWidth = width - 20;
    return (
      <Box>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{truncate(task.id, 12).padEnd(12)} </Text>
        <Text color={isSelected ? theme.colors.accent : theme.colors.text} bold={isSelected}>
          {truncate(task.title, titleWidth)}
        </Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{' ' + timestamp}</Text>
      </Box>
    );
  }

  // ── Normal card — terminal style ──────────────────────────────────────────
  const borderColor = isSelected ? theme.colors.borderActive : theme.colors.border;

  return (
    <Box
      flexDirection="column"
      borderStyle="single"
      borderColor={borderColor}
      paddingX={1}
      marginBottom={0}
    >
      {/* Row 1: Task ID (left) + Timestamp (right) */}
      <Box justifyContent="space-between">
        <Text color={isSelected ? theme.colors.accent : theme.colors.textDim} dimColor={!isSelected && theme.isDim}>
          {truncate(task.id.toUpperCase(), 14)}
        </Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>
          {timestamp}
        </Text>
      </Box>

      {/* Row 2: Title — bold, dominant */}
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
            color={isSelected ? theme.colors.text : theme.colors.text}
            bold
            wrap="truncate"
          >
            {truncate(task.title, inner)}
          </Text>
        )}
      </Box>

      {/* Row 3: Label pills */}
      <Box gap={1}>
        {task.labels.slice(0, 3).map(l => (
          <Text key={l} color={theme.colors.textDim} dimColor={theme.isDim}>
            [{l}]
          </Text>
        ))}
        {showProject && task._project && (
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>
            [{truncate(task._project, 10)}]
          </Text>
        )}
      </Box>

      {/* Row 4: Progress bar (only if present) */}
      {pct !== null && (
        <Box>
          <Text color={pct >= 80 ? theme.colors.success : pct >= 40 ? theme.colors.warning : theme.colors.textDim}>
            {renderProgress(pct, Math.max(4, Math.floor(inner * 0.55)))}
          </Text>
          <Text color={theme.colors.textDim} dimColor={theme.isDim}> {pct}%</Text>
        </Box>
      )}
    </Box>
  );
});

export default Card;
