import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Box, Text, useInput, useApp, useStdout } from 'ink';
import TextInput from 'ink-text-input';
import chokidar from 'chokidar';
import path from 'path';

function useStdoutDimensions() {
  const { stdout } = useStdout();
  const [dimensions, setDimensions] = useState([stdout.columns, stdout.rows]);

  useEffect(() => {
    const handler = () => setDimensions([stdout.columns, stdout.rows]);
    stdout.on('resize', handler);
    return () => { stdout.off('resize', handler); };
  }, [stdout]);

  return dimensions;
}

import type { Task } from '../core/task.js';
import { listTasks, listAllWorkspaceTasks, getTask, getTasksDir, createTask, updateTask } from '../core/store.js';
import { discoverWorkspaces, type WorkspaceConfig } from '../core/discovery.js';
import { defaultTimeTracking, defaultAssignee } from '../core/task.js';
import { getRepoName, getCurrentBranch } from '../core/git.js';
import { getConfig } from '../config/load.js';
import { getUserConfig } from '../config/user.js';
import Board from './Board.js';
import Detail from './Detail.js';
import Activity from './Activity.js';
import Timeline from './Timeline.js';
import Sidebar from './Sidebar.js';
import Search, { applySearchFilter } from './Search.js';
import EditOverlay from './EditOverlay.js';
import { appendComment } from '../core/store.js';
import CommandPalette, { type Command } from './CommandPalette.js';
import { ThemeProvider, useTheme, useThemeSwitcher } from './ThemeContext.js';

// ─── State Types ──────────────────────────────────────────────────────────────

type ActivePane = 'board' | 'detail' | 'search' | 'help' | 'edit' | 'sidebar';
type View = 'kanban' | 'timeline';

const COLUMNS = ['backlog', 'todo', 'in-progress', 'blocked', 'review', 'done'];

// ─── App Wrapper ──────────────────────────────────────────────────────────────

export default function App({ targetDirectory }: { targetDirectory?: string }) {
  const userConfig = getUserConfig();
  return (
    <ThemeProvider initialThemeName={userConfig.ui.theme}>
      <AppInner targetDirectory={targetDirectory} />
    </ThemeProvider>
  );
}

// ─── App Inner ────────────────────────────────────────────────────────────────

function AppInner({ targetDirectory }: { targetDirectory?: string }) {
  const theme = useTheme();
  const setTheme = useThemeSwitcher();
  const { exit } = useApp();
  const [cols, rows] = useStdoutDimensions();

  const [tasks, setTasks] = useState<Task[]>([]);
  const [repoName, setRepoName] = useState('kora');
  const [branch, setBranch] = useState('main');

  const [view, setView] = useState<View>('kanban');
  const [activePane, setActivePane] = useState<ActivePane>('board');
  const [selectedCol, setSelectedCol] = useState(0);
  const [selectedRow, setSelectedRow] = useState(0);
  const [selectedTimelineRow, setSelectedTimelineRow] = useState(0);
  const [showActivity, setShowActivity] = useState(true);

  const [searchQuery, setSearchQuery] = useState('');
  const [newTaskTitle, setNewTaskTitle] = useState('');
  const [isCreatingTask, setIsCreatingTask] = useState(false);

  const config = getConfig();

  const [workspaces, setWorkspaces] = useState<WorkspaceConfig[]>([]);
  const [activeWorkspacePath, setActiveWorkspacePath] = useState<string>('ALL');
  const [showProjects, setShowProjects] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [sidebarSelection, setSidebarSelection] = useState<string>('ALL');
  const [lastKeyTime, setLastKeyTime] = useState<{ key: string, at: number }>({ key: '', at: 0 });
  const [isQuickCommenting, setIsQuickCommenting] = useState(false);
  const [quickComment, setQuickComment] = useState('');
  const [isInlineEditing, setIsInlineEditing] = useState(false);
  const [editingTitle, setEditingTitle] = useState('');
  const [isCommandPaletteOpen, setIsCommandPaletteOpen] = useState(false);
  const [compactCards, setCompactCards] = useState(false);

  useEffect(() => {
    const cwds = discoverWorkspaces(targetDirectory || process.cwd());
    setWorkspaces(cwds);
    if (cwds.length === 1) {
      setActiveWorkspacePath(cwds[0]!.path);
      setSidebarSelection(cwds[0]!.path);
    } else if (cwds.length > 1) {
      setActivePane('sidebar');
    }
  }, [targetDirectory]);

  // Handle debounced project switching
  useEffect(() => {
    const timer = setTimeout(() => {
      setActiveWorkspacePath(sidebarSelection);
    }, 150); // 150ms debounce
    return () => clearTimeout(timer);
  }, [sidebarSelection]);

  // ─── Load Data ─────────────────────────────────────────────────────────────

  const refresh = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);
    let t: Task[] = [];
    try {
      if (activeWorkspacePath === 'ALL' && workspaces.length > 0) {
        t = await listAllWorkspaceTasks(workspaces);
      } else if (activeWorkspacePath !== 'ALL') {
        t = await listTasks(undefined, activeWorkspacePath);
      }
      setTasks(t);
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [activeWorkspacePath, workspaces]);

  useEffect(() => {
    process.stdout.write('\x1b[?1049h'); // enter alt buffer
    refresh();
    getRepoName().then(setRepoName).catch(() => { });
    getCurrentBranch().then(setBranch).catch(() => { });

    return () => {
      process.stdout.write('\x1b[?1049l'); // exit alt buffer
    };
  }, [refresh]);

  // ─── File Watcher ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (workspaces.length === 0) return;
    const paths = activeWorkspacePath === 'ALL'
      ? workspaces.map(w => path.join(w.path, '.tasks', '**/*.md'))
      : [path.join(activeWorkspacePath, '.tasks', '**/*.md')];
      
    const watcher = chokidar.watch(paths, {
      ignored: [/\.locks\//, /\.tmp$/],
      persistent: true,
      ignoreInitial: true,
      awaitWriteFinish: { stabilityThreshold: 200, pollInterval: 50 },
    });

    const handler = () => { refresh(true); };
    watcher.on('add', handler).on('change', handler).on('unlink', handler);
    return () => { watcher.close(); };
  }, [refresh, workspaces, activeWorkspacePath]);

  // ─── Derived State ─────────────────────────────────────────────────────────

  const filteredTasks = useMemo(
    () => applySearchFilter(tasks, searchQuery),
    [tasks, searchQuery]
  );

  const colTasks = useCallback(
    (status: string) => filteredTasks.filter(t => t.status === status),
    [filteredTasks]
  );

  const currentColStatus = COLUMNS[selectedCol] ?? 'todo';
  const currentColTasks = colTasks(currentColStatus);
  const currentTask = currentColTasks[selectedRow] ?? null;

  // ─── Header Stats ───────────────────────────────────────────────────────────
  const blockedCount = tasks.filter(t => t.status === 'blocked').length;
  const inFlightCount = tasks.filter(t => t.status === 'in-progress').length;
  const thirtyMinAgo = Date.now() - 30 * 60 * 1000;
  const agentCount = tasks.filter(t =>
    t.assigned_to.type === 'agent' &&
    t.status === 'in-progress' &&
    new Date(t.updated_at ?? t.created_at).getTime() > thirtyMinAgo
  ).length;

  // ─── Input ─────────────────────────────────────────────────────────────────

  useInput((input, key) => {
    // Command Palette
    if (isCommandPaletteOpen) {
      if (key.escape) setIsCommandPaletteOpen(false);
      return;
    }

    // Inline Editing
    if (isInlineEditing) {
      if (key.escape) {
        setIsInlineEditing(false);
        setEditingTitle('');
      }
      return;
    }

    // Quick Commenting
    if (isQuickCommenting) {
      if (key.escape) { setIsQuickCommenting(false); setQuickComment(''); }
      return;
    }

    // Creating new task
    if (isCreatingTask) {
      if (key.escape) { setIsCreatingTask(false); setNewTaskTitle(''); }
      return;
    }

    // Search mode
    if (activePane === 'search') {
      if (key.escape) { setActivePane('board'); setSearchQuery(''); }
      return;
    }

    // Help overlay
    if (activePane === 'help') {
      setActivePane('board');
      return;
    }

    // Edit overlay
    if (activePane === 'edit') {
      // The EditOverlay component handles its own keys via useInput and TextInput.
      // We explicitly return here so global keys ('q', 't', 'r', etc.) don't intercept typing.
      return;
    }

    // Global keys
    if (input === 'q') { exit(); return; }
    if (input === '?') { setActivePane('help'); return; }
    if (input === '/') { setActivePane('search'); return; }
    if (input === 'r') { refresh(); return; }
    if (input === 's') { setActivePane(p => p === 'sidebar' ? 'board' : 'sidebar'); return; }
    if (input === 't') {
      setView(v => v === 'kanban' ? 'timeline' : 'kanban');
      setActivePane('board');
      return;
    }
    if (input === 'a' && key.ctrl) { setShowActivity(v => !v); return; } // Ctrl+a to toggle activity instead of plain 'a'
    if (input === 'p') { setShowProjects(v => !v); return; }

    // Detail pane
    if (activePane === 'detail') {
      if (key.escape || input === 'h') { setActivePane('board'); return; }
      if (input === 'e') {
        if (currentTask) setActivePane('edit');
        return;
      }
      return;
    }

    // Sidebar pane
    if (activePane === 'sidebar') {
      if (key.escape) { setActivePane('board'); return; }
      
      const allPaths = ['ALL', ...workspaces.map(w => w.path)];
      const idx = allPaths.indexOf(sidebarSelection);
      if (key.upArrow || input === 'k') {
        const nextIdx = Math.max(0, idx - 1);
        setSidebarSelection(allPaths[nextIdx]!);
      }
      if (key.downArrow || input === 'j') {
        const nextIdx = Math.min(allPaths.length - 1, idx + 1);
        setSidebarSelection(allPaths[nextIdx]!);
      }
      // Pressing 'l' or Enter confirms and closes sidebar
      if (key.return || input === 'l') { 
        setActiveWorkspacePath(sidebarSelection);
        setActivePane('board');
      }
      return;
    }

    // Board nav
    if (activePane === 'board') {
      if (input === ':') {
        if (currentTask) setIsCommandPaletteOpen(true);
        return;
      }
      if (input === 'z') {
        setCompactCards(v => !v);
        return;
      }

      if (view === 'timeline') {
        if (key.upArrow || input === 'k') setSelectedTimelineRow(r => Math.max(0, r - 1));
        if (key.downArrow || input === 'j') setSelectedTimelineRow(r => r + 1);
        if (key.return) setActivePane('detail');
        return;
      }

      // Kanban nav
      if (key.upArrow || input === 'k') {
        setSelectedRow(r => Math.max(0, r - 1));
      }
      if (key.downArrow || input === 'j') {
        setSelectedRow(r => Math.min(Math.max(0, currentColTasks.length - 1), r + 1));
      }
      if (key.leftArrow || input === 'h') {
        setSelectedCol(c => Math.max(0, c - 1));
        setSelectedRow(0);
      }
      if (key.rightArrow || input === 'l') {
        setSelectedCol(c => Math.min(COLUMNS.length - 1, c + 1));
        setSelectedRow(0);
      }

      // ─── Vim Navigation ───────────────────────────────────────────────────
      const now = Date.now();
      if (input === 'g') {
        if (lastKeyTime.key === 'g' && now - lastKeyTime.at < 500) {
          setSelectedRow(0); // gg -> Jump to top
          setLastKeyTime({ key: '', at: 0 });
        } else {
          setLastKeyTime({ key: 'g', at: now });
        }
        return;
      }
      if (input === 'G') {
        setSelectedRow(Math.max(0, currentColTasks.length - 1)); // G -> Jump to bottom
        return;
      }
      if (key.ctrl && input === 'd') { // Ctrl+d -> Page down
        setSelectedRow(r => Math.min(Math.max(0, currentColTasks.length - 1), r + 5));
        return;
      }
      if (key.ctrl && input === 'u') { // Ctrl+u -> Page up
        setSelectedRow(r => Math.max(0, r - 5));
        return;
      }

      // ─── Quick Actions ────────────────────────────────────────────────────
      if (input === 'a') { // Quick Assign
        if (currentTask) {
          const me = process.env['USER'] || 'user';
          const newAssignee = currentTask.assigned_to.id === me 
            ? { type: 'unassigned', id: '' } 
            : { type: 'human' as const, id: me };
          updateTask(currentTask.id, { assigned_to: newAssignee, _filePath: currentTask._filePath } as any).then(() => refresh(true));
        }
        return;
      }
      if (input === 'c') { // Quick Comment
        if (currentTask) setIsQuickCommenting(true);
        return;
      }
      if (input >= '1' && input <= '6') { // Direct status jump
        const idx = parseInt(input) - 1;
        if (currentTask && COLUMNS[idx]) {
          updateTask(currentTask.id, { 
            status: COLUMNS[idx] as Task['status'],
            _filePath: currentTask._filePath
          } as any).then(() => refresh(true));
        }
        return;
      }

      if (input === '[' || input === '{') {
        if (currentTask && selectedCol > 0) {
          const newStatus = COLUMNS[selectedCol - 1];
          updateTask(currentTask.id, { 
            status: newStatus as Task['status'],
            _filePath: currentTask._filePath 
          } as any).then(() => refresh(true));
        }
        return;
      }
      if (input === ']' || input === '}') {
        if (currentTask && selectedCol < COLUMNS.length - 1) {
          const newStatus = COLUMNS[selectedCol + 1];
          updateTask(currentTask.id, { 
            status: newStatus as Task['status'],
            _filePath: currentTask._filePath
          } as any).then(() => refresh(true));
        }
        return;
      }
      if (input === 'e') {
        if (currentTask) {
          setActivePane('edit');
        }
        return;
      }
      if (key.return) { if (currentTask) setActivePane('detail'); return; }
      if (input === 'n') { setIsCreatingTask(true); return; }
      if (input === 'i') {
        if (currentTask) {
          setIsInlineEditing(true);
          setEditingTitle(currentTask.title);
        }
        return;
      }
    }
  });

  // ─── New Task Handler ───────────────────────────────────────────────────────

  const handleCreateTask = async (title: string) => {
    if (!title.trim()) { setIsCreatingTask(false); setNewTaskTitle(''); return; }
    await createTask({
      title,
      description: '',
      status: currentColStatus as Task['status'],
      priority: 'medium',
      labels: [],
      created_by: { type: 'human', id: process.env['USER'] || 'user' },
      assigned_to: defaultAssignee(),
      depends_on: [],
      spawned_from: null,
      time_tracking: defaultTimeTracking(),
      comments: [],
      metadata: {},
      folder: 'misc',
    } as Parameters<typeof createTask>[0], activeWorkspacePath === 'ALL' ? workspaces[0]?.path : activeWorkspacePath);
    await refresh();
    setIsCreatingTask(false);
    setNewTaskTitle('');
  };

  // ─── Layout Dimensions ─────────────────────────────────────────────────────

  const detailWidth = 44;
  const sidebarWidth = activePane === 'sidebar' ? 24 : 0;
  const activityWidth = showActivity ? 28 : 0;
  const boardWidth = cols - (activePane === 'detail' ? detailWidth : 0) - activityWidth - sidebarWidth;
  const contentHeight = rows - 3; // header + statusbar + search

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box flexDirection="column" height={rows} width={cols}>
      {/* HEADER */}
      <Box height={3} borderBottom borderStyle="single" borderColor={theme.colors.borderActive} paddingX={2} justifyContent="space-between">
        <Text bold color={theme.colors.accent}>⬡ KORA </Text>
        <Box gap={2}>
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>{repoName} {branch}</Text>
          {blockedCount > 0 && <Text color={theme.colors.blocked}>⛔ {blockedCount} blocked</Text>}
          {inFlightCount > 0 && <Text color={theme.colors.inProgress}>⟳ {inFlightCount} in flight</Text>}
          {agentCount > 0 && <Text color={theme.colors.agent}>⬡ {agentCount} agents</Text>}
          <Text color={theme.colors.textDim} dimColor={theme.isDim}>{tasks.length} tasks</Text>
        </Box>
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>
          {new Date().toLocaleTimeString()}
        </Text>
      </Box>

      {/* SEARCH BAR (always visible when active) */}
      {activePane === 'search' && (
        <Search
          query={searchQuery}
          onChange={setSearchQuery}
          onSubmit={() => setActivePane('board')}
          resultCount={filteredTasks.length}
          totalCount={tasks.length}
        />
      )}

      {/* MAIN CONTENT */}
      <Box flexDirection="row" flexGrow={1} height={contentHeight}>
        {/* SIDEBAR */}
        {activePane === 'sidebar' && (
          <Sidebar
            workspaces={workspaces}
            activeWorkspacePath={sidebarSelection}
            onSelect={() => {}}
            width={sidebarWidth}
            height={contentHeight}
          />
        )}

        {/* BOARD or TIMELINE */}
        <Box flexDirection="column" width={boardWidth} flexGrow={1}>
          {view === 'timeline' ? (
            <Timeline
              tasks={filteredTasks}
              width={boardWidth}
              height={contentHeight}
              selectedRow={selectedTimelineRow}
            />
          ) : (
            <Board
              tasks={filteredTasks}
              selectedCol={selectedCol}
              selectedRow={selectedRow}
              activePane={activePane}
              width={boardWidth}
              height={contentHeight}
              showProjects={showProjects}
              compact={compactCards}
              isEditingTitle={(id) => isInlineEditing && currentTask?.id === id}
              editingTitle={editingTitle}
              onEditingTitleChange={setEditingTitle}
              onEditingTitleSubmit={async (val) => {
                if (currentTask && val.trim()) {
                  await updateTask(currentTask.id, { title: val.trim(), _filePath: currentTask._filePath } as any);
                  await refresh(true);
                }
                setIsInlineEditing(false);
                setEditingTitle('');
              }}
            />
          )}
          {isLoading && (
            <Box position="absolute" width={boardWidth} height={contentHeight} justifyContent="center" alignItems="center">
              <Box paddingX={1} borderStyle="round" borderColor={theme.colors.warning}>
                <Text color={theme.colors.warning} bold italic> Loading Tasks... </Text>
              </Box>
            </Box>
          )}
        </Box>

        {/* DETAIL PANE */}
        {activePane === 'detail' && currentTask && (
          <Detail
            task={currentTask}
            width={detailWidth}
            height={contentHeight}
          />
        )}

        {/* ACTIVITY STREAM */}
        {showActivity && (
          <Activity
            width={activityWidth}
            height={contentHeight}
          />
        )}
      </Box>

      {/* STATUS BAR */}
      <Box height={3} borderTop borderStyle="single" borderColor={theme.colors.border} paddingX={2} justifyContent="space-between" alignItems="center">
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>
          {activePane === 'board'
            ? '[j/k/h/l] move  [:] palette  [i] rename  [a] assign  [c] comment  [z] compact  [n] new  [q] quit'
            : activePane === 'sidebar'
            ? '[j/k] select  [Enter] confirm  [Esc] close'
            : activePane === 'detail'
              ? '[j/k] scroll  [e] edit  [Esc] back'
              : activePane === 'search'
                ? '[Esc] cancel'
                : '[any] close help'}
        </Text>
        <Text color="cyan" dimColor>
          {currentTask ? currentTask.id : '—'}
        </Text>
      </Box>

      {/* HELP OVERLAY */}
      {activePane === 'help' && (
        <Box
          position="absolute"
          width={cols}
          height={rows}
          justifyContent="center"
          alignItems="center"
        >
          <Box
            flexDirection="column"
            borderStyle="bold"
            borderColor={theme.colors.borderActive}
            paddingX={3}
            paddingY={1}
            width={62}
          >
            <Box justifyContent="center" marginBottom={1}>
              <Text bold color={theme.colors.accent}> ⬡ KORA — Keybindings </Text>
            </Box>
            <HelpRow keys="j/k ↑↓" desc="Navigate cards" />
            <HelpRow keys="h/l ←→" desc="Switch columns" />
            <HelpRow keys="gg / G" desc="Top / Bottom of column" />
            <HelpRow keys="Ctrl-u/d" desc="Page Up / Down" />
            <HelpRow keys="Enter" desc="Open task detail" />
            <HelpRow keys="i" desc="Inline rename" />
            <HelpRow keys=":" desc="Command Palette" />
            <HelpRow keys="a" desc="Quick Assign Me" />
            <HelpRow keys="c" desc="Quick Comment" />
            <HelpRow keys="1-6" desc="Move to Status" />
            <HelpRow keys="Esc" desc="Close pane / cancel" />
            <HelpRow keys="z" desc="Toggle compact mode" />
            <HelpRow keys="n" desc="New task" />
            <HelpRow keys="/" desc="Search / filter" />
            <HelpRow keys="s" desc="Toggle Projects Sidebar" />
            <HelpRow keys="t" desc="Toggle timeline view" />
            <HelpRow keys="Ctrl-a" desc="Toggle activity stream" />
            <HelpRow keys="p" desc="Toggle project visibility" />
            <HelpRow keys="r" desc="Refresh" />
            <HelpRow keys="?" desc="This help" />
            <HelpRow keys="q" desc="Quit" />
            <Box marginTop={1} justifyContent="center">
              <Text color={theme.colors.textDim} dimColor={theme.isDim}>Press any key to close</Text>
            </Box>
          </Box>
        </Box>
      )}

      {/* NEW TASK OVERLAY */}
      {isCreatingTask && (
        <Box
          position="absolute"
          width={cols}
          height={rows}
          justifyContent="center"
          alignItems="center"
        >
          <Box
            flexDirection="column"
            borderStyle="bold"
            borderColor={theme.colors.borderActive}
            paddingX={3}
            paddingY={1}
            width={52}
          >
            <Box justifyContent="center" marginBottom={1}>
              <Text bold color={theme.colors.accent}>✦ Create New Task</Text>
            </Box>
            <Box marginBottom={1}>
              <Text color={theme.colors.textDim} dimColor={theme.isDim}>Status: </Text>
              <Text color={theme.colors.warning}>{currentColStatus}</Text>
            </Box>
            <Box borderStyle="single" borderColor={theme.colors.borderActive} paddingX={1}>
              <TextInput
                value={newTaskTitle}
                onChange={setNewTaskTitle}
                onSubmit={handleCreateTask}
                placeholder="Task title…"
              />
            </Box>
            <Box marginTop={1} justifyContent="space-between">
              <Text color="gray" dimColor>Esc: Cancel</Text>
              <Text color="cyan">Enter: Create</Text>
            </Box>
          </Box>
        </Box>
      )}
      {/* EDIT OVERLAY */}
      {activePane === 'edit' && currentTask && (
        <EditOverlay
          task={currentTask}
          width={cols}
          height={rows}
          onCancel={() => setActivePane('board')}
          onSave={async (patch, cmt) => {
            await updateTask(currentTask.id, { ...patch, _filePath: currentTask._filePath } as any);
            if (cmt) {
              await appendComment(currentTask.id, {
                id: Math.random().toString(36).slice(2, 9),
                at: new Date().toISOString(),
                type: 'comment',
                author: { type: 'human', id: process.env['USER'] || 'user' },
                body: cmt,
              }, undefined, currentTask._filePath);
            }
            await refresh();
            setActivePane('board');
          }}
        />
      )}
      {/* QUICK COMMENT OVERLAY */}
      {isQuickCommenting && currentTask && (
        <Box
          position="absolute"
          width={cols}
          height={rows}
          justifyContent="center"
          alignItems="center"
        >
          <Box
            flexDirection="column"
            borderStyle="bold"
            borderColor={theme.colors.borderActive}
            paddingX={3}
            paddingY={1}
            width={52}
          >
            <Box justifyContent="center" marginBottom={1}>
              <Text bold color={theme.colors.accent}>✎ Quick Comment: {currentTask.id}</Text>
            </Box>
            <Box borderStyle="single" borderColor={theme.colors.borderActive} paddingX={1}>
              <TextInput
                value={quickComment}
                onChange={setQuickComment}
                onSubmit={async (val) => {
                  if (val.trim()) {
                    await appendComment(currentTask.id, {
                      id: Math.random().toString(36).slice(2, 9),
                      at: new Date().toISOString(),
                      type: 'comment',
                      author: { type: 'human', id: process.env['USER'] || 'user' },
                      body: val,
                    }, undefined, currentTask._filePath);
                    await refresh(true);
                  }
                  setIsQuickCommenting(false);
                  setQuickComment('');
                }}
                placeholder="Add note and Enter..."
              />
            </Box>
            <Box marginTop={1} justifyContent="center">
              <Text color={theme.colors.textDim} dimColor={theme.isDim}>Esc: Cancel</Text>
            </Box>
          </Box>
        </Box>
      )}

      {/* COMMAND PALETTE OVERLAY */}
      {isCommandPaletteOpen && currentTask && (
        <Box
          position="absolute"
          width={cols}
          height={rows}
          justifyContent="center"
          alignItems="center"
        >
          <CommandPalette
            width={48}
            onClose={() => setIsCommandPaletteOpen(false)}
            commands={([] as Command[]).concat(
              // Move Status
              COLUMNS.map((s, idx) => ({
                id: `move-${s}`,
                label: `Move to ${s}`,
                category: 'Status',
                handler: () => {
                  updateTask(currentTask.id, { 
                    status: s as Task['status'],
                    _filePath: currentTask._filePath
                  } as any).then(() => refresh(true));
                }
              })),
              // Appearance
              ['default', 'bright', 'neon', 'mono'].map((t) => ({
                id: `theme-${t}`,
                label: `Switch to ${t} theme`,
                category: 'Appearance',
                handler: () => setTheme(t),
              })),
              // Assign
              [
                {
                  id: 'assign-me',
                  label: 'Assign to me',
                  category: 'Assignee',
                  handler: () => {
                    updateTask(currentTask.id, { 
                      assigned_to: { type: 'human' as const, id: process.env['USER'] || 'user' },
                      _filePath: currentTask._filePath
                    } as any).then(() => refresh(true));
                  }
                },
                {
                  id: 'unassign',
                  label: 'Unassign',
                  category: 'Assignee',
                  handler: () => {
                    updateTask(currentTask.id, { 
                      assigned_to: { type: 'unassigned', id: '' },
                      _filePath: currentTask._filePath
                    } as any).then(() => refresh(true));
                  }
                }
              ],
              // Priority
              (['high', 'medium', 'low'] as const).map(p => ({
                id: `priority-${p}`,
                label: `Set priority to ${p}`,
                category: 'Priority',
                handler: () => {
                  updateTask(currentTask.id, { 
                    priority: p,
                    _filePath: currentTask._filePath
                  } as any).then(() => refresh(true));
                }
              })),
              // Renaming
              [
                {
                  id: 'rename',
                  label: 'Rename task (inline)',
                  category: 'Edit',
                  handler: () => {
                    setIsInlineEditing(true);
                    setEditingTitle(currentTask.title);
                  }
                },
                {
                  id: 'quick-comment',
                  label: 'Quick comment',
                  category: 'Edit',
                  handler: () => {
                    setIsQuickCommenting(true);
                    setQuickComment('');
                  }
                }
              ]
            )}
          />
        </Box>
      )}
    </Box>
  );
}

function HelpRow({ keys, desc }: { keys: string; desc: string }) {
  return (
    <Box gap={2}>
      <Text color="cyan">{keys.padEnd(12)}</Text>
      <Text color="white" dimColor>{desc}</Text>
    </Box>
  );
}
