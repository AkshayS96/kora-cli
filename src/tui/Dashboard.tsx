import React, { useMemo } from 'react';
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

  const recentKnowledge = [...knowledge]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 6);

  // ─── Activity Logic (7 Days) ──────────────────────────────────────────────
  
  const activityData = useMemo(() => {
    const days = 7;
    const data: Array<{ date: string, label: string, tasks: number, comments: number, total: number }> = [];
    const now = new Date();
    
    for (let i = 0; i < days; i++) {
      const d = new Date();
      d.setDate(now.getDate() - i);
      const dateStr = d.toISOString().split('T')[0]!;
      
      let taskCount = 0;
      let commentCount = 0;
      
      tasks.forEach(t => {
        if (t.created_at.startsWith(dateStr) || t.updated_at.startsWith(dateStr)) taskCount++;
        t.comments.forEach(c => { if (c.at.startsWith(dateStr)) commentCount++; });
      });
      
      data.push({ 
        date: dateStr, 
        label: d.toLocaleDateString(undefined, { weekday: 'short' }).toUpperCase(),
        tasks: taskCount,
        comments: commentCount,
        total: taskCount + commentCount
      });
    }
    return data.reverse();
  }, [tasks]);

  const maxActivity = Math.max(...activityData.map(d => d.total), 1);
  const avgVelocity = (activityData.reduce((acc, d) => acc + d.total, 0) / 7).toFixed(1);
  
  const chartHeight = 8;
  const colWidth = Math.floor((width - 34) / 7);

  return (
    <Box flexDirection="column" width={width} height={height} paddingX={2} gap={1}>
      {/* 1. PROJECT VELOCITY (7D) */}
      <Box 
        flexDirection="column" 
        borderStyle="round" 
        borderColor={theme.colors.borderActive} 
        paddingX={2}
        height={chartHeight + 6}
      >
        <Box position="absolute" marginTop={-1} marginLeft={1} backgroundColor={theme.colors.bgDim} paddingX={1}>
          <Text color={theme.colors.accent} bold> {theme.icons.statusChange} PROJECT VELOCITY (7D) </Text>
        </Box>

        <Box flexDirection="row" justifyContent="space-between" marginTop={1} alignItems="flex-end" flexGrow={1}>
          {activityData.map((d, i) => {
            const isToday = i === 6;
            const barHeight = Math.max(1, Math.floor((d.total * chartHeight) / maxActivity));
            
            return (
              <Box key={d.date} flexDirection="column" alignItems="center" width={colWidth}>
                {/* Count Label */}
                <Text color={isToday ? theme.colors.accent : theme.colors.textDim} bold={isToday}>
                  {d.total > 0 ? d.total : ''}
                </Text>
                
                {/* Visual Bar */}
                <Box 
                  width={Math.min(6, colWidth - 2)} 
                  height={barHeight} 
                  backgroundColor={isToday ? theme.colors.accent : theme.colors.bgActive}
                />
                
                {/* Day Label */}
                <Box marginTop={1} borderTop borderStyle="single" borderColor={theme.colors.border} width="100%" justifyContent="center">
                  <Text color={isToday ? theme.colors.accentSecondary : theme.colors.textDim} bold={isToday}>
                    {d.label}
                  </Text>
                </Box>
              </Box>
            );
          })}

          {/* Velocity Summary Sidebar (Inside Chart Box) */}
          <Box flexDirection="column" width={20} marginLeft={2} borderLeft borderStyle="single" borderColor={theme.colors.border} paddingLeft={2} justifyContent="center">
            <Text color={theme.colors.textDim}>Avg Velocity</Text>
            <Text color={theme.colors.accent} bold>{avgVelocity}</Text>
            <Text color={theme.colors.textDim}>pts / day</Text>
          </Box>
        </Box>
      </Box>

      {/* 2. LOWER CONTENT */}
      <Box flexDirection="row" flexGrow={1} gap={2}>
        {/* Knowledge Base (Left) */}
        <Box 
          flexDirection="column" 
          flexGrow={1} 
          borderStyle="round" 
          borderColor={theme.colors.border}
          paddingX={2}
        >
          <Box position="absolute" marginTop={-1} marginLeft={1} backgroundColor={theme.colors.bgDim} paddingX={1}>
            <Text color={theme.colors.accent} bold> {theme.icons.knowledge} MEMORY </Text>
          </Box>
          <Box flexDirection="column" marginTop={1}>
            {recentKnowledge.length === 0 ? (
              <Box flexGrow={1} justifyContent="center" alignItems="center">
                <Text color={theme.colors.textDim} italic>No permanent memory synthesized yet</Text>
              </Box>
            ) : (
              recentKnowledge.map(k => (
                <Box key={k.id} gap={2}>
                  <Text color={theme.colors.accent}>›</Text>
                  <Box flexGrow={1}>
                    <Text color={theme.colors.text} wrap="truncate">{k.title}</Text>
                  </Box>
                  <Text color={theme.colors.textDim}>[{k.id}]</Text>
                </Box>
              ))
            )}
          </Box>
        </Box>

        {/* Stats Sidebar (Right) */}
        <Box flexDirection="column" width={28} gap={1}>
          <Box 
            flexDirection="column" 
            borderStyle="round" 
            borderColor={theme.colors.border}
            paddingX={2}
            paddingY={1}
          >
            <Box marginBottom={1}>
              <Text color={theme.colors.accentSecondary} bold>VITALS</Text>
            </Box>
            <StatRow label="In Flight" value={tasks.filter(t => t.status === 'in-progress' || t.status === 'review').length} color={theme.colors.inProgress} />
            <StatRow label="Blocked" value={tasks.filter(t => t.status === 'blocked').length} color={theme.colors.blocked} />
            <StatRow label="Done" value={tasks.filter(t => t.status === 'done').length} color={theme.colors.success} />
          </Box>
          
          <Box 
            flexGrow={1} 
            borderStyle="round" 
            borderColor={theme.colors.border} 
            paddingX={2} 
            paddingY={1}
            justifyContent="center"
            alignItems="center"
          >
            <Text color={theme.colors.textDim} bold>PROGRESS</Text>
            <Box marginTop={1}>
              <Text color={theme.colors.success} bold>
                {Math.round((tasks.filter(t => t.status === 'done').length / (tasks.length || 1)) * 100)}%
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
});

function StatRow({ label, value, color }: { label: string, value: number, color: string }) {
  return (
    <Box justifyContent="space-between">
      <Text color="#565f89">{label}</Text>
      <Text color={color} bold>{value}</Text>
    </Box>
  );
}

export default Dashboard;
