import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { Knowledge, KnowledgeTypeEnum } from '../core/knowledge.js';
import { useTheme } from './ThemeContext.js';
import { Selector } from './Selector.js';

interface KnowledgeBaseEditorProps {
  knowledge: Knowledge;
  width: number;
  height: number;
  onSave: (patch: Partial<Knowledge>) => Promise<void>;
  onCancel: () => void;
}

export function KnowledgeBaseEditor({ knowledge, width, height, onSave, onCancel }: KnowledgeBaseEditorProps) {
  const theme = useTheme();
  const [activeField, setActiveField] = useState<number>(0);
  const [title, setTitle] = useState(knowledge.title);
  const [type, setType] = useState(knowledge.type);
  const [tags, setTags] = useState(knowledge.tags.join(', '));
  const [description, setDescription] = useState(knowledge.description);

  const numFields = 6; // Title, Type, Tags, Content, Save, Cancel

  useInput((input, key) => {
    if (key.escape) { onCancel(); return; }
    if (key.tab) { setActiveField(f => (f + 1) % numFields); return; }
    
    if (key.upArrow || (input === 'k' && activeField >= 4)) {
      setActiveField(f => Math.max(0, f - 1));
    }
    if (key.downArrow || (input === 'j' && activeField < 4)) {
      setActiveField(f => Math.min(numFields - 1, f + 1));
    }

    // Horizontal selection
    if (key.leftArrow || input === 'h') {
      if (activeField === 1) {
        const options = KnowledgeTypeEnum.options;
        const idx = options.indexOf(type);
        if (idx > 0) setType(options[idx - 1]!);
      } else if (activeField === 5) {
        setActiveField(4);
      }
    }
    if (key.rightArrow || input === 'l') {
      if (activeField === 1) {
        const options = KnowledgeTypeEnum.options;
        const idx = options.indexOf(type);
        if (idx < options.length - 1) setType(options[idx + 1]!);
      } else if (activeField === 4) {
        setActiveField(5);
      }
    }

    if (key.return) {
      if (activeField === 4) onSave({ title, type, tags: tags.split(',').map(t => t.trim()).filter(t => t), description });
      else if (activeField === 5) onCancel();
      else {
        // Only advance if not already at last field (handled by j/k)
        if (activeField < 3) setActiveField(f => f + 1);
      }
    }
  });

  return (
    <Box flexDirection="column" paddingX={2} paddingY={1} flexGrow={1}>
      <Box marginBottom={1}>
        <Text bold color={theme.colors.accentSecondary}>EDITING: {knowledge.id}</Text>
      </Box>

      {/* Title */}
      <Box marginBottom={1} flexDirection="column">
        <Text color={activeField === 0 ? theme.colors.accent : theme.colors.textDim} bold>Title</Text>
        <Box borderStyle="single" borderColor={activeField === 0 ? theme.colors.borderActive : theme.colors.border} paddingX={1}>
          <TextInput value={title} onChange={setTitle} focus={activeField === 0} />
        </Box>
      </Box>

      {/* Type & Tags Row */}
      <Box gap={4} marginBottom={1}>
        <Box flexDirection="column" flexGrow={1}>
          <Text color={activeField === 1 ? theme.colors.accent : theme.colors.textDim} bold>Type</Text>
          <Selector options={KnowledgeTypeEnum.options} value={type} onChange={setType} isActive={activeField === 1} />
        </Box>
        <Box flexDirection="column" width={30}>
          <Text color={activeField === 2 ? theme.colors.accent : theme.colors.textDim} bold>Tags</Text>
          <Box borderStyle="single" borderColor={activeField === 2 ? theme.colors.borderActive : theme.colors.border} paddingX={1}>
            <TextInput value={tags} onChange={setTags} focus={activeField === 2} placeholder="tag1, tag2" />
          </Box>
        </Box>
      </Box>

      {/* Content */}
      <Box flexDirection="column" flexGrow={1} marginBottom={1}>
        <Text color={activeField === 3 ? theme.colors.accent : theme.colors.textDim} bold>Content (Markdown)</Text>
        <Box flexGrow={1} borderStyle="single" borderColor={activeField === 3 ? theme.colors.borderActive : theme.colors.border} paddingX={1}>
          <TextInput value={description} onChange={setDescription} focus={activeField === 3} />
        </Box>
      </Box>

      {/* Buttons */}
      <Box justifyContent="flex-end" gap={2}>
        <Box backgroundColor={activeField === 4 ? theme.colors.bgActive : theme.colors.bgDim} paddingX={2}>
          <Text color={activeField === 4 ? theme.colors.textActive : theme.colors.accent} bold> SAVE </Text>
        </Box>
        <Box backgroundColor={activeField === 5 ? theme.colors.bgActive : theme.colors.bgDim} paddingX={2}>
          <Text color={activeField === 5 ? theme.colors.textActive : theme.colors.textDim}> CANCEL </Text>
        </Box>
      </Box>
    </Box>
  );
}

export default KnowledgeBaseEditor;
