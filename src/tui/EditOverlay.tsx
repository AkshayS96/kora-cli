import React, { useState } from 'react';
import { Box, Text, useInput } from 'ink';
import TextInput from 'ink-text-input';
import { Task, ALL_STATUSES, ALL_PRIORITIES } from '../core/task.js';
import { useTheme } from './ThemeContext.js';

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

  const numFields = 6; // Title, Status, Priority, Assignee, Comment, Save

  useInput((input, key) => {
    if (key.escape) {
      onCancel();
      return;
    }

    if (key.upArrow || (input === 'k' && activeField === 5)) {
      setActiveField(f => Math.max(0, f - 1));
      return;
    }
    if (key.downArrow || (input === 'j' && activeField === 5)) {
      setActiveField(f => Math.min(numFields - 1, f + 1));
      return;
    }

    // Toggle logic for Enums
    if (activeField === 1) { // Status
      if (key.leftArrow || input === 'h') {
        const idx = ALL_STATUSES.indexOf(status);
        if (idx > 0) setStatus(ALL_STATUSES[idx - 1]!);
      }
      if (key.rightArrow || input === 'l') {
        const idx = ALL_STATUSES.indexOf(status);
        if (idx < ALL_STATUSES.length - 1) setStatus(ALL_STATUSES[idx + 1]!);
      }
    }

    if (activeField === 2) { // Priority
      if (key.leftArrow || input === 'h') {
        const idx = ALL_PRIORITIES.indexOf(priority);
        if (idx > 0) setPriority(ALL_PRIORITIES[idx - 1]!);
      }
      if (key.rightArrow || input === 'l') {
        const idx = ALL_PRIORITIES.indexOf(priority);
        if (idx < ALL_PRIORITIES.length - 1) setPriority(ALL_PRIORITIES[idx + 1]!);
      }
    }

    if (key.return) {
      if (activeField === 5) {
        // Save
        void executeSave();
      } else {
        // Advance cursor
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
        width={56}
        backgroundColor="#000000" // prevent bleed
      >
        <Box justifyContent="center" marginBottom={1}>
          <Text bold color={theme.colors.accent}>✦ Edit Task: {task.id}</Text>
        </Box>

        <FieldRow 
          label="Title" 
          isActive={activeField === 0}
          theme={theme}
        >
          {activeField === 0 ? (
            <TextInput value={title} onChange={setTitle} placeholder="Title..." />
          ) : (
            <Text color={title ? theme.colors.text : theme.colors.textDim}>{title || 'empty'}</Text>
          )}
        </FieldRow>

        <FieldRow label="Status" isActive={activeField === 1} theme={theme}>
          <Text color={activeField === 1 ? theme.colors.warning : theme.colors.text}>
            {activeField === 1 ? `◀ ${status} ▶` : status}
          </Text>
        </FieldRow>

        <FieldRow label="Priority" isActive={activeField === 2} theme={theme}>
          <Text color={activeField === 2 ? theme.colors.warning : theme.colors.text}>
            {activeField === 2 ? `◀ ${priority} ▶` : priority}
          </Text>
        </FieldRow>

        <FieldRow label="Assignee" isActive={activeField === 3} theme={theme}>
          {activeField === 3 ? (
            <TextInput value={assignee} onChange={setAssignee} placeholder="user..." />
          ) : (
            <Text color={assignee ? theme.colors.text : theme.colors.textDim}>{assignee || 'unassigned'}</Text>
          )}
        </FieldRow>

        <Box marginTop={1} marginBottom={0}>
          <Text color={activeField === 4 ? theme.colors.accent : theme.colors.textDim}>Append Comment:</Text>
        </Box>
        <Box 
          borderStyle="single" 
          borderColor={activeField === 4 ? theme.colors.borderActive : theme.colors.border} 
          paddingX={1}
          marginBottom={1}
        >
          {activeField === 4 ? (
            <TextInput value={newComment} onChange={setNewComment} placeholder="Add a note..." />
          ) : (
            <Text color={theme.colors.textDim}>{newComment || '...'}</Text>
          )}
        </Box>

        <Box justifyContent="space-between">
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>Esc: Cancel</Text>
          <Text color={theme.colors.accent} dimColor={theme.isDim}>↑/↓: Navigate</Text>
          <Box
            backgroundColor={activeField === 5 ? theme.colors.borderActive : undefined}
            paddingX={1}
          >
            <Text color={activeField === 5 ? 'black' : theme.colors.textDim}> [ SAVE ] </Text>
          </Box>
        </Box>
      </Box>
    </Box>
  );
}

function FieldRow({ label, isActive, theme, children }: { label: string, isActive: boolean, theme: any, children: React.ReactNode }) {
  return (
    <Box marginBottom={1}>
      <Box width={12}>
        <Text color={isActive ? theme.colors.accent : theme.colors.textDim}>{label}:</Text>
      </Box>
      <Box flexGrow={1}>
        {children}
      </Box>
    </Box>
  );
}
