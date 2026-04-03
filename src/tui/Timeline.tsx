import React from 'react';
import { Box, Text } from 'ink';
import type { Task } from '../core/task.js';
import { useTheme } from './ThemeContext.js';

interface TimelineProps {
  tasks: Task[];
  width: number;
  height: number;
  selectedRow: number;
}

const DAYS = 7;

export default function Timeline({ tasks, width, height, selectedRow }: TimelineProps) {
  const theme = useTheme();
  const now = Date.now();
  const start = now - DAYS * 86400_000;
  const barWidth = width - 30; // reserve left for task names

  const tasksWithTime = tasks.filter(
    t => t.time_tracking.sessions.length > 0 || t.time_tracking.started_at
  );

  return (
    <Box flexDirection="column" flexGrow={1} paddingX={1}>
      {/* Header */}
      <Box marginBottom={1}>
        <Text color={theme.colors.accent} bold>Timeline</Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}> — last {DAYS} days  </Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>[t] back to kanban</Text>
      </Box>

      {/* Day headers */}
      <Box>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>{''.padEnd(22)}</Text>
        {renderDayLabels(start, barWidth, theme)}
      </Box>

      {/* Task rows */}
      <Box flexDirection="column">
        {tasksWithTime.length === 0 ? (
          <Box justifyContent="center" marginTop={4}>
            <Text color={theme.colors.warning} dimColor={theme.isDim} italic>No time-tracked tasks</Text>
          </Box>
        ) : (
          tasksWithTime.slice(0, height - 6).map((task, idx) => (
            <TimelineRow
              key={task.id}
              task={task}
              isSelected={idx === selectedRow}
              start={start}
              now={now}
              barWidth={barWidth}
            />
          ))
        )}
      </Box>

      {/* Legend */}
      <Box marginTop={1} gap={3}>
        <Text color={theme.colors.agent}>█ agent</Text>
        <Text color={theme.colors.human}>█ human</Text>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>░ unworked</Text>
      </Box>
    </Box>
  );
}

function renderDayLabels(start: number, width: number, theme: any): React.ReactElement {
  const days = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const cellW = Math.floor(width / DAYS);
  const labels = Array.from({ length: DAYS }, (_, i) => {
    const d = new Date(start + i * 86400_000);
    return days[d.getDay()] ?? '---';
  });
  return <Text color={theme.colors.textDim} dimColor={theme.isDim}>{labels.map(l => l.padEnd(cellW)).join('')}</Text>;
}

interface RowProps {
  task: Task;
  isSelected: boolean;
  start: number;
  now: number;
  barWidth: number;
}

function TimelineRow({ task, isSelected, start, now, barWidth }: RowProps) {
  const theme = useTheme();
  const nameColor = isSelected ? theme.colors.text : theme.colors.textDim;
  const name = task.title.slice(0, 20).padEnd(20);
  const id = task.id.slice(0, 11).padEnd(11);

  // Build bar
  const range = now - start;
  const bar = Array(barWidth).fill('░');

  for (const s of task.time_tracking.sessions) {
    const sStart = Math.max(new Date(s.started).getTime() - start, 0);
    const sEnd = s.ended
      ? Math.min(new Date(s.ended).getTime() - start, range)
      : range;

    const startPos = Math.floor((sStart / range) * barWidth);
    const endPos = Math.min(Math.floor((sEnd / range) * barWidth), barWidth - 1);
    const char = s.actor.includes('agent') || s.actor.includes('claude') || s.actor.includes('gpt') ? '█' : '▓';

    for (let i = startPos; i <= endPos; i++) bar[i] = char;
  }

  const barStr = bar.join('');
  const agentBar = barStr.replace(/[▓]/g, '░'); // separate render trick
  const humanBar = barStr.replace(/[█]/g, '░');

  return (
    <Box>
      <Text color={nameColor as any} dimColor={!isSelected && theme.isDim}>
        {isSelected ? '▶ ' : '  '}{id} {name}
      </Text>
      <Text color={theme.colors.agent}>{barStr.replace(/[▓░]/g, c => c === '░' ? ' ' : '█')}</Text>
      <Text color={theme.colors.human}>{barStr.replace(/[█░]/g, c => c === '░' ? ' ' : '▓')}</Text>
      <Text color={theme.colors.textDim} dimColor={theme.isDim}>{barStr.replace(/[█▓]/g, '░')}</Text>
    </Box>
  );
}
