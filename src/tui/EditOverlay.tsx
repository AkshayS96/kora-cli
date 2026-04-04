import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { Task, ALL_STATUSES, ALL_PRIORITIES } from '../core/task.js';
import { useTheme } from './ThemeContext.js';
import { Selector } from './Selector.js';

interface EditOverlayProps {
  task: Task;
  onSave: (patch: Partial<Task>, comment?: string) => Promise<void>;
  onCancel: () => void;
  width: number;
  height: number;
}

export default function EditOverlay({ task, onSave, onCancel, width, height }: EditOverlayProps) {
  const theme = useTheme();
  const [activeField, setActiveField] = useState<number>(0);
  const [title, setTitle] = useState(task.title);
  const [status, setStatus] = useState(task.status);
  const [priority, setPriority] = useState(task.priority);
  const [assignee, setAssignee] = useState(task.assigned_to.id);
  const [newComment, setNewComment] = useState('');

  const numFields = 7; // Title, Status, Priority, Assignee, Comment, Save, Cancel

  useInput((input, key) => {
    if (key.escape) {
      onCancel();
      return;
    }

    if (key.upArrow || (input === 'k' && (activeField === 5 || activeField === 6))) {
      setActiveField(f => f === 6 ? 5 : Math.max(0, f - 1));
      return;
    }
    if (key.downArrow || (input === 'j' && (activeField === 5 || activeField === 6))) {
      setActiveField(f => Math.min(numFields - 1, f + 1));
      return;
    }

    // Horizontal navigation for Selectors and Bottom Buttons
    if (key.leftArrow || input === 'h') {
      if (activeField === 1) { // Status
        const idx = ALL_STATUSES.indexOf(status);
        if (idx > 0) setStatus(ALL_STATUSES[idx - 1]!);
      } else if (activeField === 2) { // Priority
        const idx = ALL_PRIORITIES.indexOf(priority);
        if (idx > 0) setPriority(ALL_PRIORITIES[idx - 1]!);
      } else if (activeField === 6) { // On Cancel, move to Save
        setActiveField(5);
      }
    }

    if (key.rightArrow || input === 'l') {
      if (activeField === 1) { // Status
        const idx = ALL_STATUSES.indexOf(status);
        if (idx < ALL_STATUSES.length - 1) setStatus(ALL_STATUSES[idx + 1]!);
      } else if (activeField === 2) { // Priority
        const idx = ALL_PRIORITIES.indexOf(priority);
        if (idx < ALL_PRIORITIES.length - 1) setPriority(ALL_PRIORITIES[idx + 1]!);
      } else if (activeField === 5) { // On Save, move to Cancel
        setActiveField(6);
      }
    }

    if (key.return) {
      if (activeField === 5) {
        void executeSave();
      } else if (activeField === 6) {
        onCancel();
      } else {
        setActiveField(f => f + 1);
      }
    }
  });

  const executeSave = async () => {
    const patch: Partial<Task> = {
      title,
      status,
      priority,
      assigned_to: assignee 
        ? { type: 'human', id: assignee }
        : { type: 'unassigned', id: '' }
    };
    await onSave(patch, newComment.trim());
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
        width={64}
        backgroundColor="#000000"
      >
        <Box justifyContent="center" marginBottom={1}>
          <Text bold color={theme.colors.accent}>✦ Edit Task: {task.id}</Text>
        </Box>

        <FieldRow 
          label="Title" 
          isActive={activeField === 0}
          theme={theme}
        >
          <Box 
            flexGrow={1} 
            borderStyle="single" 
            borderColor={activeField === 0 ? theme.colors.borderActive : theme.colors.border}
            paddingX={1}
          >
            <TextInput 
              value={title} 
              onChange={setTitle} 
              placeholder="Title..." 
              focus={activeField === 0}
            />
          </Box>
        </FieldRow>

        <FieldRow label="Status" isActive={activeField === 1} theme={theme}>
          <Selector 
            options={ALL_STATUSES} 
            value={status} 
            onChange={setStatus} 
            isActive={activeField === 1} 
          />
        </FieldRow>

        <FieldRow label="Priority" isActive={activeField === 2} theme={theme}>
          <Selector 
            options={ALL_PRIORITIES} 
            value={priority} 
            onChange={setPriority} 
            isActive={activeField === 2} 
          />
        </FieldRow>

        <FieldRow label="Assignee" isActive={activeField === 3} theme={theme}>
          <Box 
            flexGrow={1} 
            borderStyle="single" 
            borderColor={activeField === 3 ? theme.colors.borderActive : theme.colors.border}
            paddingX={1}
          >
            <TextInput 
              value={assignee} 
              onChange={setAssignee} 
              placeholder="user..." 
              focus={activeField === 3}
            />
          </Box>
        </FieldRow>

        <Box marginTop={1} flexDirection="column">
          <Text color={activeField === 4 ? theme.colors.accent : theme.colors.textDim} bold>
            Append Comment:
          </Text>
          <Box 
            borderStyle="single" 
            borderColor={activeField === 4 ? theme.colors.borderActive : theme.colors.border} 
            paddingX={1}
            height={3}
          >
            <TextInput 
              value={newComment} 
              onChange={setNewComment} 
              placeholder="Add a note (this will be added as a comment)..." 
              focus={activeField === 4}
            />
          </Box>
        </Box>

        <Box marginTop={1} justifyContent="space-between" alignItems="center">
          <Box gap={2}>
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>[Esc] Cancel</Text>
            <Text color={theme.colors.textDim} dimColor={theme.isDim}>[Tab] Navigate</Text>
          </Box>
          
          <Box gap={1}>
            <Box
              backgroundColor={activeField === 5 ? theme.colors.bgActive : theme.colors.bgDim}
              paddingX={2}
            >
              <Text color={activeField === 5 ? theme.colors.textActive : theme.colors.accent} bold>
                SAVE
              </Text>
            </Box>
            <Box
              backgroundColor={activeField === 6 ? theme.colors.bgActive : theme.colors.bgDim}
              paddingX={2}
            >
              <Text color={activeField === 6 ? theme.colors.textActive : theme.colors.textDim}>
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
