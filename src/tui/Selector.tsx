import React from 'react';
import { Box, Text } from 'ink';
import { useTheme } from './ThemeContext.js';

interface SelectorProps<T extends string> {
  options: readonly T[];
  value: T;
  onChange: (val: T) => void;
  isActive: boolean;
  onConfirm?: () => void;
}

export function Selector<T extends string>({
  options,
  value,
  onChange,
  isActive,
  onConfirm,
}: SelectorProps<T>) {
  const theme = useTheme();

  return (
    <Box flexDirection="row" gap={1}>
      {options.map((opt) => {
        const isSelected = value === opt;
        const isFocus = isActive && isSelected;

        return (
          <Box
            key={opt}
            paddingX={1}
            backgroundColor={isFocus ? theme.colors.bgActive : isSelected ? theme.colors.bgDim : undefined}
          >
            <Text
              color={isFocus ? theme.colors.textActive : isSelected ? theme.colors.accent : theme.colors.textDim}
              bold={isSelected}
            >
              {opt.toUpperCase()}
            </Text>
          </Box>
        );
      })}
    </Box>
  );
}
