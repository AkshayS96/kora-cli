import React from 'react';
import { Box, Text } from 'ink';
import type { Knowledge } from '../core/knowledge.js';
import { useTheme } from './ThemeContext.js';
import KnowledgeBaseEditor from './KnowledgeBaseEditor.js';

interface KnowledgeBaseProps {
  knowledge: Knowledge[];
  selectedIndex: number;
  width: number;
  height: number;
  activePane: string;
  isEditing?: boolean;
  onSave?: (patch: Partial<Knowledge>) => Promise<void>;
  onCancel?: () => void;
}

export const KnowledgeBase = React.memo(({
  knowledge, selectedIndex, width, height, activePane,
  isEditing, onSave, onCancel
}: KnowledgeBaseProps) => {
  const theme = useTheme();
  const listWidth = Math.floor(width * 0.3);
  const contentWidth = width - listWidth - 2;

  const selectedEntry = knowledge[selectedIndex];

  return (
    <Box flexDirection="row" flexGrow={1} height={height}>
      {/* List Panel */}
      <Box
        flexDirection="column"
        width={listWidth}
        borderStyle="round"
        borderColor={activePane === 'knowledge-list' ? theme.colors.borderActive : theme.colors.border}
      >
        <Box position="absolute" marginTop={-1} paddingX={1} marginLeft={1}>
          <Text color={activePane === 'knowledge-list' ? theme.colors.borderActive : theme.colors.textDim} bold>
            {' ' + theme.icons.knowledge + ' KNOWLEDGE BASE '}
          </Text>
        </Box>

        <Box flexDirection="column" paddingX={1} paddingY={1} flexGrow={1}>
          {knowledge.length === 0 ? (
            <Box flexGrow={1} justifyContent="center" alignItems="center">
              <Text color={theme.colors.textDim} italic>No entries found</Text>
            </Box>
          ) : (
            knowledge.map((entry, idx) => {
              const isSelected = selectedIndex === idx;
              return (
                <Box 
                  key={entry.id} 
                  paddingX={1} 
                  backgroundColor={isSelected && activePane === 'knowledge-list' ? theme.colors.bgActive : undefined}
                >
                  <Text 
                    color={isSelected && activePane === 'knowledge-list' ? theme.colors.textActive : isSelected ? theme.colors.accent : theme.colors.text}
                    wrap="truncate"
                    bold={isSelected}
                  >
                    {isSelected ? '▶ ' : '  '}{entry.title}
                  </Text>
                </Box>
              );
            })
          )}
        </Box>
      </Box>

      {/* Content Panel */}
      <Box
        flexDirection="column"
        width={contentWidth}
        borderStyle="round"
        borderColor={activePane.startsWith('knowledge-edit') || activePane === 'knowledge-content' ? theme.colors.borderActive : theme.colors.border}
        marginLeft={1}
      >
        <Box position="absolute" marginTop={-1} paddingX={1} marginLeft={1}>
          <Text color={activePane.startsWith('knowledge-edit') || activePane === 'knowledge-content' ? theme.colors.borderActive : theme.colors.textDim} bold>
            {isEditing ? ' EDITOR VIEW ' : ' DOCUMENT VIEW '}
          </Text>
        </Box>

        <Box flexDirection="column" paddingX={0} paddingY={0} flexGrow={1} overflowY="hidden">
          {!selectedEntry ? (
            <Box flexGrow={1} justifyContent="center" alignItems="center">
              <Text color={theme.colors.textDim} italic>Select an entry to read</Text>
            </Box>
          ) : isEditing ? (
            <KnowledgeBaseEditor
              knowledge={selectedEntry}
              width={contentWidth}
              height={height - 2}
              onSave={onSave!}
              onCancel={onCancel!}
            />
          ) : (
            <Box flexDirection="column" paddingX={3} paddingY={1} flexGrow={1}>
              <Box marginBottom={1} flexDirection="column">
                <Text bold color={theme.colors.accent} wrap="wrap"># {selectedEntry.title}</Text>
                <Box gap={2} marginTop={1}>
                  <Box gap={1}>
                    <Text color={theme.colors.textDim}>ID:</Text>
                    <Text color={theme.colors.success}>{selectedEntry.id}</Text>
                  </Box>
                  <Box gap={1}>
                    <Text color={theme.colors.textDim}>Type:</Text>
                    <Text color={theme.colors.warning}>{selectedEntry.type.toUpperCase()}</Text>
                  </Box>
                </Box>
                {selectedEntry.tags.length > 0 && (
                  <Box gap={1} marginTop={0}>
                    <Text color={theme.colors.textDim}>Tags:</Text>
                    <Text color={theme.colors.todo}>{selectedEntry.tags.join(', ')}</Text>
                  </Box>
                )}
              </Box>
              
              <Box marginY={1}>
                <Text color={theme.colors.border}>{'─'.repeat(contentWidth - 6)}</Text>
              </Box>

              <Box flexDirection="column" flexGrow={1}>
                <Text color={theme.colors.text}>{selectedEntry.description}</Text>
              </Box>
              
              <Box marginTop={1} justifyContent="flex-end">
                <Text color={theme.colors.textDim} italic>Last updated: {new Date(selectedEntry.updated_at).toLocaleString()}</Text>
              </Box>
            </Box>
          )}
        </Box>
      </Box>
    </Box>
  );
});

export default KnowledgeBase;
