import React from 'react';
import { Box, Text } from 'ink';
import type { WorkspaceConfig } from '../core/discovery.js';
import { useTheme } from './ThemeContext.js';

interface SidebarProps {
  workspaces: WorkspaceConfig[];
  activeWorkspacePath: string; // The selected local path, or 'ALL' if global
  onSelect: (workspace: WorkspaceConfig | null) => void; 
  width: number;
  height: number;
}

export const Sidebar = React.memo(({ workspaces, activeWorkspacePath, width, height, onSelect }: SidebarProps) => {
  const theme = useTheme();
  // We don't manage `useInput` here to keep `App.tsx` strictly managing the overarching UI state
  // Actually, wait, `useInput` would be nice to just slide up and down here? Yes, let's keep it simple.
  
  return (
    <Box
      flexDirection="column"
      width={width}
      height={height}
      borderRight
      borderStyle="single"
      borderColor={theme.colors.borderActive}
      paddingX={1}
    >
      <Box marginBottom={1} borderBottom borderStyle="single" borderColor={theme.colors.border}>
        <Text bold color={theme.colors.accent}>PROJECTS</Text>
      </Box>

      {/* Aggregate View */}
      <Box marginBottom={1}>
        <Text color={activeWorkspacePath === 'ALL' ? theme.colors.warning : theme.colors.text} bold={activeWorkspacePath === 'ALL'}>
          {activeWorkspacePath === 'ALL' ? '▶ ' : '  '}
          All Projects
        </Text>
      </Box>

      {/* Specific Discovered Workspaces */}
      {workspaces.map((ws) => {
        const isActive = activeWorkspacePath === ws.path;
        return (
          <Box key={ws.path}>
            <Text color={isActive ? theme.colors.warning : theme.colors.textDim} bold={isActive} wrap="truncate">
              {isActive ? '▶ ' : '  '}
              {ws.name}
            </Text>
          </Box>
        );
      })}

      <Box flexGrow={1} />
      <Box marginTop={1}>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>[s] Navigate</Text>
      </Box>
    </Box>
  );
});

export default Sidebar;
