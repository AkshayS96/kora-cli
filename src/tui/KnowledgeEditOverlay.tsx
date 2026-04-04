import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { Knowledge, KnowledgeTypeEnum } from '../core/knowledge.js';
import { useTheme } from './ThemeContext.js';
import { Selector } from './Selector.js';

interface KnowledgeEditOverlayProps {
  knowledge: Knowledge;
  onSave: (patch: Partial<Knowledge>) => Promise<void>;
  onCancel: () => void;
  width: number;
  height: number;
}

export default function KnowledgeEditOverlay({ knowledge, onSave, onCancel, width, height }: KnowledgeEditOverlayProps) {
  const theme = useTheme();
  const [activeField, setActiveField] = useState<number>(0);
  const [title, setTitle] = useState(knowledge.title);
  const [type, setType] = useState(knowledge.type);
  const [tags, setTags] = useState(knowledge.tags.join(', '));
  const [description, setDescription] = useState(knowledge.description);

  const numFields = 6; // Title, Type, Tags, Content (Description), Save, Cancel

  useInput((input, key) => {
    if (key.escape) {
      onCancel();
      return;
    }

    if (key.upArrow || (input === 'k' && (activeField === 4 || activeField === 5))) {
      setActiveField(f => f === 5 ? 4 : Math.max(0, f - 1));
      return;
    }
    if (key.downArrow || (input === 'j' && (activeField === 4 || activeField === 5))) {
      setActiveField(f => Math.min(numFields - 1, f + 1));
      return;
    }

    if (key.tab) {
      setActiveField(f => (f + 1) % numFields);
      return;
    }

    // Horizontal navigation for Selector and Bottom Buttons
    if (key.leftArrow || input === 'h') {
      if (activeField === 1) { // Type
        const options = KnowledgeTypeEnum.options;
        const idx = options.indexOf(type);
        if (idx > 0) setType(options[idx - 1]!);
      } else if (activeField === 5) { // On Cancel, move to Save
        setActiveField(4);
      }
    }

    if (key.rightArrow || input === 'l') {
      if (activeField === 1) { // Type
        const options = KnowledgeTypeEnum.options;
        const idx = options.indexOf(type);
        if (idx < options.length - 1) setType(options[idx + 1]!);
      } else if (activeField === 4) { // On Save, move to Cancel
        setActiveField(5);
      }
    }

    if (key.return) {
      if (activeField === 4) {
        void executeSave();
      } else if (activeField === 5) {
        onCancel();
      } else {
        setActiveField(f => f + 1);
      }
    }
  });

  const executeSave = async () => {
    const patch: Partial<Knowledge> = {
      title,
      type,
      tags: tags.split(',').map(t => t.trim()).filter(t => t),
      description,
    };
    await onSave(patch);
  };

  return (
    <Box
      position="absolute"
      width={width}
      height={height}
      justifyContent="center"
      alignItems="center"
    >
      <Box
        flexDirection="column"
        borderStyle="bold"
        borderColor={theme.colors.borderActive}
        paddingX={3}
        paddingY={1}
        width={70}
        backgroundColor="#000000"
      >
        <Box justifyContent="center" marginBottom={1}>
          <Text bold color={theme.colors.accent}>✦ Edit Knowledge: {knowledge.id}</Text>
        </Box>

        <FieldRow label="Title" isActive={activeField === 0} theme={theme}>
          <Box 
            flexGrow={1} 
            borderStyle="single" 
            borderColor={activeField === 0 ? theme.colors.borderActive : theme.colors.border}
            paddingX={1}
          >
            <TextInput 
              value={title} 
              onChange={setTitle} 
              focus={activeField === 0}
            />
          </Box>
        </FieldRow>

        <FieldRow label="Type" isActive={activeField === 1} theme={theme}>
          <Selector 
            options={KnowledgeTypeEnum.options} 
            value={type} 
            onChange={setType} 
            isActive={activeField === 1} 
          />
        </FieldRow>

        <FieldRow label="Tags" isActive={activeField === 2} theme={theme}>
          <Box 
            flexGrow={1} 
            borderStyle="single" 
            borderColor={activeField === 2 ? theme.colors.borderActive : theme.colors.border}
            paddingX={1}
          >
            <TextInput 
              value={tags} 
              onChange={setTags} 
              placeholder="comma, separated, tags"
              focus={activeField === 2}
            />
          </Box>
        </FieldRow>

        <Box marginTop={1} flexDirection="column">
          <Text color={activeField === 3 ? theme.colors.accent : theme.colors.textDim} bold>
            Content:
          </Text>
          <Box 
            borderStyle="single" 
            borderColor={activeField === 3 ? theme.colors.borderActive : theme.colors.border} 
            paddingX={1}
            height={8}
          >
            <TextInput 
              value={description} 
              onChange={setDescription} 
              focus={activeField === 3}
            />
          </Box>
        </Box>

        <Box marginTop={1} justifyContent="space-between" alignItems="center">
          <Box gap={2}>
            <Text color={theme.colors.textDim}>[Esc] Cancel</Text>
            <Text color={theme.colors.textDim}>[Tab] Navigate</Text>
          </Box>
          
          <Box gap={1}>
            <Box
              backgroundColor={activeField === 4 ? theme.colors.bgActive : theme.colors.bgDim}
              paddingX={2}
            >
              <Text color={activeField === 4 ? theme.colors.textActive : theme.colors.accent} bold>
                SAVE
              </Text>
            </Box>
            <Box
              backgroundColor={activeField === 5 ? theme.colors.bgActive : theme.colors.bgDim}
              paddingX={2}
            >
              <Text color={activeField === 5 ? theme.colors.textActive : theme.colors.textDim}>
                CANCEL
              </Text>
            </Box>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function FieldRow({ label, isActive, theme, children }: { label: string, isActive: boolean, theme: any, children: React.ReactNode }) {
  return (
    <Box marginBottom={1} alignItems="center">
      <Box width={10}>
        <Text color={isActive ? theme.colors.accent : theme.colors.textDim} bold>{label}:</Text>
      </Box>
      <Box flexGrow={1}>
        {children}
      </Box>
    </Box>
  );
}
