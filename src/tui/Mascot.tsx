import React, { useState, useEffect } from 'react';
import { Box, Text } from 'ink';
import { useTheme } from './ThemeContext.js';

const FRAMES = [
  { head: ' ⬡ ', body: '/[ ]\\' },
  { head: ' ⬢ ', body: '/[•]\\' },
  { head: ' ⬥ ', body: '/[ ]\\' },
  { head: ' ⬢ ', body: '/[•]\\' },
];

export const Mascot = () => {
  const theme = useTheme();
  const [frameIndex, setFrameIndex] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setFrameIndex((prev) => (prev + 1) % FRAMES.length);
    }, 450);

    return () => clearInterval(timer);
  }, []);

  const f = FRAMES[frameIndex]!;

  return (
    <Box flexDirection="column" alignItems="center" width={5}>
      <Text color={theme.colors.accent} bold>{f.head}</Text>
      <Text color={theme.colors.accent}>{f.body}</Text>
    </Box>
  );
};

export default Mascot;
