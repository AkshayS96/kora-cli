import React from 'react';
import { Box, Text } from 'ink';
import type { Task } from '../core/task.js';
import type { Knowledge } from '../core/knowledge.js';
import { useTheme } from './ThemeContext.js';

interface DashboardProps {
  tasks: Task[];
  knowledge: Knowledge[];
  width: number;
  height: number;
}

export const Dashboard = React.memo(({ tasks, knowledge, width, height }: DashboardProps) => {
  const theme = useTheme();

  const inProgressTasks = tasks.filter(t => t.status === 'in-progress').slice(0, 8);
  const recentKnowledge = [...knowledge]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 8);

  const statsWidth = 24;
  const mainWidth = width - statsWidth - 6;
  const sectionHeight = Math.floor((height - 6) / 2);

  return (
    <Box flexDirection="row" width={width} height={height} paddingX={2} paddingY={1}>
      {/* MAIN VIEW */}
      <Box flexDirection="column" width={mainWidth} gap={1}>
        {/* Active Tasks Section */}
        <Box 
          flexDirection="column" 
          height={sectionHeight} 
          borderStyle="round" 
          borderColor={theme.colors.border}
          paddingX={2}
        >
          <Box position="absolute" marginTop={-1} marginLeft={1} backgroundColor={theme.colors.bgDim} paddingX={1}>
            <Text color={theme.colors.inProgress} bold> {theme.icons.task} ACTIVE TASKS </Text>
          </Box>
          
          <Box flexDirection="column" marginTop={1} gap={0}>
            {inProgressTasks.length === 0 ? (
              <Box flexGrow={1} justifyContent="center" alignItems="center">
                <Text color={theme.colors.textDim} italic>Focus on your next priority...</Text>
              </Box>
            ) : (
              inProgressTasks.map(t => (
                <Box key={t.id} gap={2} paddingY={0}>
                  <Text color={theme.colors.inProgress}>{t.id.padEnd(12)}</Text>
                  <Box flexGrow={1}>
                    <Text color={theme.colors.text} wrap="truncate">{t.title}</Text>
                  </Box>
                  <Text color={theme.statusColor(t.priority)}>[{t.priority.toUpperCase()}]</Text>
                </Box>
              ))
            )}
          </Box>
        </Box>

        {/* Knowledge Section */}
        <Box 
          flexDirection="column" 
          height={sectionHeight} 
          borderStyle="round" 
          borderColor={theme.colors.border}
          paddingX={2}
        >
          <Box position="absolute" marginTop={-1} marginLeft={1} backgroundColor={theme.colors.bgDim} paddingX={1}>
            <Text color={theme.colors.accent} bold> {theme.icons.knowledge} RECENT KNOWLEDGE </Text>
          </Box>
          
          <Box flexDirection="column" marginTop={1} gap={0}>
            {recentKnowledge.length === 0 ? (
              <Box flexGrow={1} justifyContent="center" alignItems="center">
                <Text color={theme.colors.textDim} italic>Knowledge synthesis pending...</Text>
              </Box>
            ) : (
              recentKnowledge.map(k => (
                <Box key={k.id} gap={2}>
                  <Text color={theme.colors.accent}>{k.id.padEnd(12)}</Text>
                  <Box flexGrow={1}>
                    <Text color={theme.colors.text} wrap="truncate">{k.title}</Text>
                  </Box>
                  <Text color={theme.colors.textDim}>{k.type.toUpperCase()}</Text>
                </Box>
              ))
            )}
          </Box>
        </Box>
      </Box>

      {/* STATS SIDEBAR */}
      <Box flexDirection="column" width={statsWidth} marginLeft={2} gap={1}>
        <Box 
          flexDirection="column" 
          borderStyle="round" 
          borderColor={theme.colors.borderActive}
          paddingX={2}
          paddingY={1}
        >
          <Box marginBottom={1}>
            <Text color={theme.colors.accentSecondary} bold>OVERVIEW</Text>
          </Box>
          <SidebarStat label="Total Tasks" value={tasks.length} color={theme.colors.text} />
          <SidebarStat label="In Progress" value={tasks.filter(t => t.status === 'in-progress').length} color={theme.colors.inProgress} />
          <SidebarStat label="Blocked" value={tasks.filter(t => t.status === 'blocked').length} color={theme.colors.blocked} />
          <SidebarStat label="Knowledge" value={knowledge.length} color={theme.colors.accent} />
          
          <Box marginTop={1} borderTop borderStyle="single" borderColor={theme.colors.border} paddingTop={1}>
            <Text color={theme.colors.success} bold>Done: {tasks.filter(t => t.status === 'done').length}</Text>
          </Box>
        </Box>

        <Box flexGrow={1} borderStyle="round" borderColor={theme.colors.border} paddingX={2} paddingY={1}>
          <Box marginBottom={1}>
            <Text color={theme.colors.textDim} bold>QUICK TIPS</Text>
          </Box>
          <Text color={theme.colors.textDim}>
            • Press [:] for Cmds
            • [K] to synth knowledge
            • [T] to manage tasks
            • [/] to search all
          </Text>
        </Box>
      </Box>
    </Box>
  );
});

function SidebarStat({ label, value, color }: { label: string, value: number, color: string }) {
  return (
    <Box justifyContent="space-between" marginBottom={0}>
      <Text color="#565f89">{label}</Text>
      <Text color={color} bold>{value}</Text>
    </Box>
  );
}

export default Dashboard;
