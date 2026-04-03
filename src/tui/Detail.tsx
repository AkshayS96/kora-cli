import React from 'react';
import { Box, Text } from 'ink';
import type { Task, Comment } from '../core/task.js';
import { useTheme } from './ThemeContext.js';
import { formatRelative, formatDuration } from '../core/time.js';

interface DetailProps {
  task: Task;
  width: number;
  height: number;
}

const COMMENT_ICONS: Record<string, string> = {
  comment: '💬',
  'status-change': '🔄',
  assignment: '👤',
  handoff: '🤝',
  system: '⚡',
};

export default function Detail({ task, width, height }: DetailProps) {
  const innerW = width - 4;
  const theme = useTheme();

  const assigneeIcon = task.assigned_to.type === 'agent' ? theme.icons.agent : theme.icons.human;
  const assigneeColor = theme.actorColor(task.assigned_to.type as 'human' | 'agent' | 'ci' | 'unassigned');

  const tt = task.time_tracking;

  return (
    <Box
      flexDirection="column"
      width={width}
      height={height}
      borderStyle="single"
      borderColor={theme.colors.borderActive}
      paddingX={1}
      overflowY="hidden"
    >
      {/* Header */}
      <Box flexDirection="column" marginBottom={1}>
        <Box>
          <Text color={theme.colors.accent} bold>{task.id}</Text>
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>  {formatRelative(task.updated_at)}</Text>
        </Box>
        <Text color={theme.colors.text} bold wrap="wrap">{task.title}</Text>
        <Box marginTop={1} gap={2}>
          <Text color={theme.statusColor(task.status) as string} bold>
            ● {task.status}
          </Text>
          <Text color={theme.priorityBorderColors[task.priority] ?? theme.colors.text}>
            ▲ {task.priority}
          </Text>
        </Box>
      </Box>

      {/* Assignee */}
      <Box marginBottom={1}>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>Assigned: </Text>
        <Text color={assigneeColor}>
          {assigneeIcon} {task.assigned_to.id || 'unassigned'}
        </Text>
        {task.assigned_to.claimed_at && (
          <Text color={theme.colors.textDim} dimColor={theme.isDim}> ({formatRelative(task.assigned_to.claimed_at)})</Text>
        )}
      </Box>

      {/* Meta row */}
      <Box gap={2} marginBottom={1} flexWrap="wrap">
        {task.estimate && <Text color={theme.colors.textDim} dimColor={theme.isDim}>Est: <Text color={theme.colors.text}>{task.estimate}</Text></Text>}
        {task.due_at && <Text color={theme.colors.warning} dimColor={theme.isDim}>Due: <Text color={theme.colors.warning}>{formatRelative(task.due_at)}</Text></Text>}
        {tt.total_seconds > 0 && <Text color={theme.colors.textDim} dimColor={theme.isDim}>◷ {formatDuration(tt.total_seconds)}</Text>}
      </Box>

      {/* Labels */}
      {task.labels.length > 0 && (
        <Box marginBottom={1} flexWrap="wrap">
          {task.labels.map(l => (
            <Text key={l} color={theme.colors.accent} dimColor={theme.isDim}>[{l}] </Text>
          ))}
        </Box>
      )}

      {/* Dependencies */}
      {task.depends_on.length > 0 && (
        <Box marginBottom={1} flexDirection="column">
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>Depends on:</Text>
          {task.depends_on.map(dep => (
            <Text key={dep} color={theme.colors.warning} dimColor={theme.isDim}>  • {dep}</Text>
          ))}
        </Box>
      )}

      {/* Context Handoff */}
      {task.context_handoff && (
        <Box
          flexDirection="column"
          borderStyle="single"
          borderColor={theme.colors.success}
          paddingX={1}
          marginBottom={1}
        >
          <Text color={theme.colors.success} bold>🤝 Handoff</Text>
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>
            by {task.context_handoff.written_by.id} · {formatRelative(task.context_handoff.written_at)}
          </Text>
          <Text color={theme.colors.text} dimColor={theme.isDim}>Progress: {task.context_handoff.progress_pct}%</Text>
          <Text color={theme.colors.text} wrap="wrap">Done: {task.context_handoff.summary}</Text>
          <Text color={theme.colors.accent} wrap="wrap">Next: {task.context_handoff.next_steps}</Text>
          {task.context_handoff.blocked_on && (
            <Text color={theme.colors.blocked}>Blocked: {task.context_handoff.blocked_on}</Text>
          )}
          {task.context_handoff.files_touched.length > 0 && (
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>Files: {task.context_handoff.files_touched.join(', ')}</Text>
          )}
        </Box>
      )}

      {/* Description */}
      {task.description && (
        <Box flexDirection="column" marginBottom={1}>
          <Text color={theme.colors.textDim} dimColor={theme.isDim} bold>Description</Text>
          <Text color={theme.colors.text} dimColor={theme.isDim} wrap="wrap">
            {task.description.slice(0, 200)}
          </Text>
        </Box>
      )}

      {/* Comments */}
      {task.comments.length > 0 && (
        <Box flexDirection="column">
          <Text color={theme.colors.textDim} dimColor={theme.isDim} bold>Comments ({task.comments.length})</Text>
          {task.comments.slice(-5).map(c => (
            <CommentRow key={c.id} comment={c} />
          ))}
        </Box>
      )}
    </Box>
  );
}

function CommentRow({ comment }: { comment: Comment }) {
  const theme = useTheme();
  const icon = COMMENT_ICONS[comment.type] ?? '•';
  const actorColor = comment.author.type === 'agent' ? theme.colors.agent : theme.colors.human;
  return (
    <Box flexDirection="column" marginTop={1}>
      <Box gap={1}>
        <Text>{icon}</Text>
        <Text color={actorColor as any}>{comment.author.id}</Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{formatRelative(comment.at)}</Text>
      </Box>
      <Box paddingLeft={2}>
        <Text color={theme.colors.text} dimColor={theme.isDim} wrap="wrap">
          {comment.body.slice(0, 120)}
        </Text>
      </Box>
    </Box>
  );
}
