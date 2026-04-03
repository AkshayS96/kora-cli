import React from 'react';
import { Box, Text } from 'ink';
import TextInput from 'ink-text-input';
import { useTheme } from './ThemeContext.js';

interface SearchProps {
  query: string;
  onChange: (q: string) => void;
  onSubmit: (q: string) => void;
  resultCount: number;
  totalCount: number;
}

export default function Search({ query, onChange, onSubmit, resultCount, totalCount }: SearchProps) {
  const theme = useTheme();
  return (
    <Box paddingX={1} gap={2}>
      <Text color={theme.colors.accent}>🔍</Text>
      <Box flexGrow={1} borderStyle="single" borderColor={theme.colors.borderActive} paddingX={1}>
        <TextInput
          value={query}
          onChange={onChange}
          onSubmit={onSubmit}
          placeholder="Search… (@alice, #label, p:high, agent:, status:done)"
        />
      </Box>
      <Text color={theme.colors.textDim} dimColor={theme.isDim}>
        {query ? `${resultCount}/${totalCount}` : `${totalCount} tasks`}
      </Text>
    </Box>
  );
}

// ─── Filter Logic (used by App.tsx) ──────────────────────────────────────────

import type { Task } from '../core/task.js';

export function applySearchFilter(tasks: Task[], query: string): Task[] {
  if (!query.trim()) return tasks;

  const tokens = query.trim().toLowerCase().split(/\s+/);

  return tasks.filter(task => {
    return tokens.every(token => {
      if (token.startsWith('@')) {
        return task.assigned_to.id.toLowerCase().includes(token.slice(1));
      }
      if (token === 'agent:') {
        return task.assigned_to.type === 'agent';
      }
      if (token.startsWith('agent:')) {
        return task.assigned_to.id.toLowerCase().includes(token.slice(6));
      }
      if (token.startsWith('#')) {
        return task.labels.some(l => l.toLowerCase().includes(token.slice(1)));
      }
      if (token.startsWith('p:')) {
        return task.priority === token.slice(2);
      }
      if (token.startsWith('status:')) {
        return task.status === token.slice(7);
      }
      if (token.startsWith('t_') || token.startsWith('t-')) {
        return task.id.toLowerCase().startsWith(token);
      }
      // Full-text match on title and description
      return (
        task.title.toLowerCase().includes(token) ||
        task.description.toLowerCase().includes(token)
      );
    });
  });
}
