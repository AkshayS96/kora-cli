import React, { useState, useMemo } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { useTheme } from './ThemeContext.js';

export interface Command {
  id: string;
  label: string;
  category: string;
  handler: () => void;
}

interface CommandPaletteProps {
  commands: Command[];
  onClose: () => void;
  width: number;
}

export default function CommandPalette({ commands, onClose, width }: CommandPaletteProps) {
  const theme = useTheme();
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);

  const filtered = useMemo(() => {
    const q = query.toLowerCase();
    return commands.filter(c => 
      c.label.toLowerCase().includes(q) || 
      c.category.toLowerCase().includes(q)
    );
  }, [commands, query]);

  useInput((input, key) => {
    if (key.escape) {
      onClose();
      return;
    }

    if (key.upArrow) {
      setSelectedIndex(i => Math.max(0, i - 1));
    }
    if (key.downArrow) {
      setSelectedIndex(i => Math.min(filtered.length - 1, i + 1));
    }

    if (key.return) {
      const selected = filtered[selectedIndex];
      if (selected) {
        selected.handler();
        onClose();
      }
    }
  });

  return (
    <Box
      flexDirection="column"
      borderStyle="bold"
      borderColor={theme.colors.borderActive}
      paddingX={2}
      paddingY={1}
      width={width}
      backgroundColor="#000000"
    >
      <Box marginBottom={1}>
        <Text color={theme.colors.accent} bold>❯ </Text>
        <TextInput 
          value={query} 
          onChange={(val) => { setQuery(val); setSelectedIndex(0); }} 
          placeholder="Type a command..."
        />
      </Box>

      <Box flexDirection="column">
        {filtered.length === 0 ? (
          <Text color={theme.colors.textDim} dimColor={theme.isDim} italic>No matches found</Text>
        ) : (() => {
          const MAX_VISIBLE = 10;
          const startIndex = Math.max(0, Math.min(
            selectedIndex - Math.floor(MAX_VISIBLE / 2),
            filtered.length - MAX_VISIBLE
          ));
          const visibleItems = filtered.slice(startIndex, startIndex + MAX_VISIBLE);

          return (
            <>
              {startIndex > 0 && (
                <Text color={theme.colors.textDim} dimColor={theme.isDim}>   ↑ {startIndex} more above</Text>
              )}
              {visibleItems.map((cmd, idx) => {
                const absoluteIdx = startIndex + idx;
                const isSelected = absoluteIdx === selectedIndex;
                return (
                  <Box key={cmd.id}>
                    <Text color={isSelected ? theme.colors.accent : theme.colors.text} bold={isSelected}>
                      {isSelected ? '▶ ' : '  '}
                      <Text color={theme.colors.textDim} dimColor={theme.isDim}>[{cmd.category}] </Text>
                      {cmd.label}
                    </Text>
                  </Box>
                );
              })}
              {filtered.length > startIndex + MAX_VISIBLE && (
                <Text color={theme.colors.textDim} dimColor={theme.isDim}>   ↓ {filtered.length - (startIndex + MAX_VISIBLE)} more below</Text>
              )}
            </>
          );
        })()}
      </Box>
    </Box>
  );
}
