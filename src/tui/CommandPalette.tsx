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
        ) : (
          filtered.slice(0, 10).map((cmd, idx) => (
            <Box key={cmd.id}>
              <Text color={idx === selectedIndex ? theme.colors.accent : theme.colors.text} bold={idx === selectedIndex}>
                {idx === selectedIndex ? '▶ ' : '  '}
                <Text color={theme.colors.textDim} dimColor={theme.isDim}>[{cmd.category}] </Text>
                {cmd.label}
              </Text>
            </Box>
          ))
        )}
        {filtered.length > 10 && (
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>  ... and {filtered.length - 10} more</Text>
        )}
      </Box>
    </Box>
  );
}
