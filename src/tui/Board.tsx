import React from 'react';
import { Box, Text } from 'ink';
import type { Task } from '../core/task.js';
import Card from './Card.js';
import { useTheme } from './ThemeContext.js';
import { getConfig } from '../config/load.js';

const ALL_COLS = ['backlog', 'todo', 'in-progress', 'blocked', 'review', 'done'] as const;

// Tasks completed in last 7 days
const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;

interface BoardProps {
  tasks: Task[];
  selectedCol: number;
  selectedRow: number;
  activePane: 'board' | 'detail' | 'search' | 'help' | 'edit' | 'sidebar';
  width: number;
  height: number;
  showProjects: boolean;
  compact?: boolean;
  isEditingTitle?: (taskId: string) => boolean;
  editingTitle?: string;
  onEditingTitleChange?: (val: string) => void;
  onEditingTitleSubmit?: (val: string) => void;
}

export const Board = React.memo(({
  tasks, selectedCol, selectedRow, activePane, width, height, showProjects,
  compact = false,
  isEditingTitle, editingTitle, onEditingTitleChange, onEditingTitleSubmit,
}: BoardProps) => {
  const theme = useTheme();
  const config = getConfig();
  const columns = (config.board.columns.length > 0 ? config.board.columns : [...ALL_COLS]) as string[];
  const wipLimits = config.board.wip_limits;

  const totalCols = columns.length;
  const colWidth = Math.floor(width / totalCols) - 1;

  const colTasks = (status: string) => tasks.filter((t: Task) => t.status === status);

  // For DONE: count tasks completed in the last 7 days
  const doneRecentCount = tasks.filter((t: Task) => {
    if (t.status !== 'done') return false;
    const at = t.updated_at ?? t.created_at;
    if (!at) return true;
    return Date.now() - new Date(at).getTime() < SEVEN_DAYS_MS;
  }).length;

  return (
    <Box flexDirection="row" flexGrow={1} height={height}>
      {columns.map((col, colIdx) => {
        const cards = colTasks(col);
        const wip = wipLimits[col] ?? 0;
        const wipAtLimit = wip > 0 && cards.length >= wip;
        const wipExceeded = wip > 0 && cards.length > wip;
        const isActiveCol = activePane === 'board' && colIdx === selectedCol;
        const isDoneCol = col === 'done';

        const headerColor = theme.statusColor(col) as string;
        const borderColor = isActiveCol ? theme.colors.borderActive : theme.colors.border;
        const headerLabel = (theme.statusLabels[col] ?? col.toUpperCase()).slice(0, colWidth - 6);

        // Done column shows "Xd7" (tasks done this week) instead of total (which is 0 after archival)
        const countDisplay = isDoneCol && wip === 0
          ? `${doneRecentCount}w`
          : wip > 0
          ? `${cards.length}/${wip}`
          : String(cards.length);

        const countColor = wipExceeded ? theme.colors.blocked : wipAtLimit ? theme.colors.warning : theme.colors.textDim;

        return (
          <Box
            key={col}
            flexDirection="column"
            width={colWidth}
            borderStyle={isActiveCol ? 'bold' : 'single'}
            borderColor={borderColor}
          >
            {/* Column header */}
            <Box
               paddingX={1}
               justifyContent="space-between"
               borderBottom={true}
               borderStyle="single"
               borderColor={borderColor}
            >
              <Text color={headerColor} bold>{headerLabel}</Text>
              <Box gap={1}>
                {wipAtLimit && !wipExceeded && (
                  <Text color={theme.colors.warning} dimColor={theme.isDim}>!</Text>
                )}
                {wipExceeded && (
                  <Text color={theme.colors.blocked}>⚠</Text>
                )}
                <Text color={countColor} dimColor={(!wipAtLimit && !wipExceeded) && theme.isDim}>
                  {countDisplay}
                </Text>
              </Box>
            </Box>

            {/* Cards */}
            <Box flexDirection="column" flexGrow={1} overflowY="hidden">
              {cards.length === 0 ? (
                <Box paddingX={1} paddingY={1} justifyContent="center">
                  <Text color={theme.colors.textDim} dimColor={theme.isDim} italic>empty</Text>
                </Box>
              ) : (() => {
                const avgCardHeight = compact ? 1 : 6;
                const visibleMax = Math.max(1, Math.floor((height - 3) / avgCardHeight));
                let startIdx = 0;

                if (isActiveCol && selectedRow >= visibleMax) {
                  startIdx = selectedRow - visibleMax + 1;
                }

                const visibleCards = cards.slice(startIdx, startIdx + visibleMax);

                return (
                  <>
                    {startIdx > 0 && (
                      <Box justifyContent="center">
                        <Text color={theme.colors.textDim} dimColor={theme.isDim}>↑ {startIdx} more</Text>
                      </Box>
                    )}
                    {visibleCards.map((task: Task, localIdx: number) => {
                      const actualIdx = startIdx + localIdx;
                      return (
                        <Card
                          key={task.id}
                          task={task}
                          isSelected={isActiveCol && actualIdx === selectedRow}
                          width={colWidth - 2}
                          showProject={showProjects}
                          compact={compact}
                          isEditingTitle={isEditingTitle?.(task.id)}
                          editingTitle={editingTitle}
                          onEditingTitleChange={onEditingTitleChange}
                          onEditingTitleSubmit={onEditingTitleSubmit}
                        />
                      );
                    })}
                    {startIdx + visibleMax < cards.length && (
                      <Box justifyContent="center">
                        <Text color={theme.colors.textDim} dimColor={theme.isDim}>
                          ↓ {cards.length - (startIdx + visibleMax)} more {compact ? '' : '(z to expand)'}
                        </Text>
                      </Box>
                    )}
                  </>
                );
              })()}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
});

export default Board;
