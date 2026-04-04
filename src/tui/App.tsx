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
import type { Knowledge } from '../core/knowledge.js';
import { listTasks, listAllWorkspaceTasks, getTask, getTasksDir, createTask, updateTask, listKnowledge, getWikiDir, updateKnowledge } from '../core/store.js';
import { discoverWorkspaces, type WorkspaceConfig } from '../core/discovery.js';
import { defaultTimeTracking, defaultAssignee } from '../core/task.js';
import { getRepoName, getCurrentBranch } from '../core/git.js';
import { getConfig } from '../config/load.js';
import { getUserConfig } from '../config/user.js';
import Board from './Board.js';
import Detail from './Detail.js';
import Timeline from './Timeline.js';
import Mascot from './Mascot.js';
import Sidebar from './Sidebar.js';
import KnowledgeBase from './KnowledgeBase.js';
import Dashboard from './Dashboard.js';
import Search, { applySearchFilter } from './Search.js';
import EditOverlay from './EditOverlay.js';
import { appendComment } from '../core/store.js';
import CommandPalette, { type Command } from './CommandPalette.js';
import { ThemeProvider, useTheme, useThemeSwitcher } from './ThemeContext.js';

// ─── State Types ──────────────────────────────────────────────────────────────

type ActivePane = 'board' | 'detail' | 'search' | 'help' | 'edit' | 'sidebar' | 'knowledge-list' | 'knowledge-content' | 'dashboard' | 'knowledge-edit' | 'tabs';
type View = 'kanban' | 'timeline' | 'knowledge' | 'dashboard';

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
  const [knowledge, setKnowledge] = useState<Knowledge[]>([]);
  const [repoName, setRepoName] = useState('kora');
  const [branch, setBranch] = useState('main');

  const [view, setView] = useState<View>('dashboard');
  const [activePane, setActivePane] = useState<ActivePane>('dashboard');
  const [selectedCol, setSelectedCol] = useState(0);
  const [selectedRow, setSelectedRow] = useState(0);
  const [selectedKnowledgeIndex, setSelectedKnowledgeIndex] = useState(0);
  const [selectedTimelineRow, setSelectedTimelineRow] = useState(0);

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
    let k: Knowledge[] = [];
    try {
      if (activeWorkspacePath === 'ALL' && workspaces.length > 0) {
        t = await listAllWorkspaceTasks(workspaces);
        k = await listKnowledge(workspaces[0]?.path);
      } else if (activeWorkspacePath !== 'ALL') {
        t = await listTasks(undefined, activeWorkspacePath);
        k = await listKnowledge(activeWorkspacePath);
      }
      setTasks(t);
      setKnowledge(k);
    } catch (e) {
      console.error(e);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [activeWorkspacePath, workspaces]);

  useEffect(() => {
    refresh();
    getRepoName().then(setRepoName).catch(() => { });
    getCurrentBranch().then(setBranch).catch(() => { });
  }, [refresh]);

  // ─── File Watcher ──────────────────────────────────────────────────────────

  useEffect(() => {
    if (workspaces.length === 0) return;
    const paths = activeWorkspacePath === 'ALL'
      ? workspaces.flatMap(w => [
          path.join(w.path, '.kora', 'tasks', '**/*.md'),
          path.join(w.path, '.kora', 'wiki', '**/*.md')
        ])
      : [
          path.join(activeWorkspacePath, '.kora', 'tasks', '**/*.md'),
          path.join(activeWorkspacePath, '.kora', 'wiki', '**/*.md')
        ];
      
    const watcher = chokidar.watch(paths, {
      ignored: [/\\.locks\//, /\\.tmp$/],
      persistent: true,
      ignoreInitial: true,
    });

    watcher.on('all', () => refresh(true));
    return () => { watcher.close(); };
  }, [activeWorkspacePath, workspaces, refresh]);

  // ─── Global Input Handler ───────────────────────────────────────────────────

  useInput((input, key) => {
    // Intercept all inputs if in a text-entry or modal state
    if (activePane === 'edit' || activePane === 'knowledge-edit' || isQuickCommenting || isInlineEditing || isCommandPaletteOpen) {
      // These components/states handle their own useInput logic
      return;
    }

    // Help overlay
    if (activePane === 'help') {
      setActivePane('dashboard');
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

    // Global keys
    if (input === 'q') { exit(); return; }
    if (input === '?') { setActivePane('help'); return; }
    if (input === '/') { setActivePane('search'); return; }
    if (input === 'r') { refresh(); return; }
    if (input === 's') { setActivePane(p => p === 'sidebar' ? 'board' : 'sidebar'); return; }
    if (input === ':') { setIsCommandPaletteOpen(true); return; }
    
    if (input === 'D') {
      setView('dashboard');
      setActivePane('dashboard');
      return;
    }
    if (input === 'T') {
      setView('kanban');
      setActivePane('board');
      return;
    }
    if (input === 'K') {
      setView('knowledge');
      setActivePane('knowledge-list');
      return;
    }

    if (input === 'p') { setShowProjects(v => !v); return; }

    // ─── Global Horizontal Tab Navigation ───
    if (activePane === 'tabs') {
      if (key.leftArrow || input === 'h') {
        if (view === 'knowledge') { setView('kanban'); }
        else if (view === 'kanban') { setView('dashboard'); }
        return;
      }
      if (key.rightArrow || input === 'l') {
        if (view === 'dashboard') { setView('kanban'); }
        else if (view === 'kanban') { setView('knowledge'); }
        return;
      }
      if (key.downArrow || input === 'j' || key.return) {
        if (view === 'dashboard') setActivePane('dashboard');
        else if (view === 'kanban') setActivePane('board');
        else if (view === 'knowledge') setActivePane('knowledge-list');
        return;
      }
    }

    if (activePane === 'dashboard') {
      if (key.rightArrow || input === 'l') { setView('kanban'); setActivePane('board'); return; }
      if (key.upArrow || input === 'k') { setActivePane('tabs'); return; }
    }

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
        if (selectedRow === 0) {
          setActivePane('tabs');
        } else {
          setSelectedRow(r => Math.max(0, r - 1));
        }
        return;
      }
      if (key.downArrow || input === 'j') {
        setSelectedRow(r => Math.min(Math.max(0, currentColTasks.length - 1), r + 1));
      }
      if (key.leftArrow || input === 'h') {
        if (selectedCol === 0) {
          setView('dashboard');
          setActivePane('dashboard');
        } else {
          setSelectedCol(c => Math.max(0, c - 1));
          setSelectedRow(0);
        }
      }
      if (key.rightArrow || input === 'l') {
        if (selectedCol === COLUMNS.length - 1) {
          setView('knowledge');
          setActivePane('knowledge-list');
        } else {
          setSelectedCol(c => Math.min(COLUMNS.length - 1, c + 1));
          setSelectedRow(0);
        }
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

    // Knowledge nav
    if (activePane === 'knowledge-list' || activePane === 'knowledge-content') {
      if (key.escape) { setView('dashboard'); setActivePane('dashboard'); return; }
      if (input === 'e') {
        setActivePane('knowledge-edit');
        return;
      }
      if (key.upArrow || input === 'k') {
        if (selectedKnowledgeIndex === 0) {
          setActivePane('tabs');
        } else {
          setSelectedKnowledgeIndex(idx => Math.max(0, idx - 1));
        }
        return;
      }
      if (key.downArrow || input === 'j') {
        setSelectedKnowledgeIndex(idx => Math.min(knowledge.length - 1, idx + 1));
      }
      if (key.rightArrow || input === 'l') {
        setActivePane('knowledge-content');
      }
      if (key.leftArrow || input === 'h') {
        if (activePane === 'knowledge-list') {
          setView('kanban');
          setActivePane('board');
          setSelectedCol(COLUMNS.length - 1);
        } else {
          setActivePane('knowledge-list');
        }
      }
      return;
    }

    // Dashboard nav
    if (activePane === 'dashboard') {
      if (key.escape) { exit(); return; }
      // Dashboard is mostly summary; pressing T or K will navigate.
      return;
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
  const boardWidth = cols - (activePane === 'detail' ? detailWidth : 0) - sidebarWidth;
  const headerHeight = 3;
  const footerHeight = 1;
  const searchHeight = activePane === 'search' ? 3 : 0;
  const contentHeight = rows - headerHeight - footerHeight - searchHeight;

  // ─── Helpers ───────────────────────────────────────────────────────────────

  const currentColStatus = COLUMNS[selectedCol];
  const currentColTasks = tasks.filter(t => t.status === currentColStatus);
  const currentTask = currentColTasks[selectedRow];

  const blockedCount = tasks.filter(t => t.status === 'blocked').length;
  const inFlightCount = tasks.filter(t => t.status === 'in-progress' || t.status === 'review').length;
  const agentCount = new Set(tasks.filter(t => t.assigned_to.type === 'agent').map(t => t.assigned_to.id)).size;

  const filteredTasks = useMemo(() => applySearchFilter(tasks, searchQuery), [tasks, searchQuery]);

  // ─── Render ────────────────────────────────────────────────────────────────

  return (
    <Box flexDirection="column" height={rows} width={cols} backgroundColor={theme.colors.bgDim}>
      {/* MODERN TAB BAR */}
      <Box 
        height={3} 
        backgroundColor={theme.colors.bgHeader} 
        paddingX={2} 
        alignItems="center"
        justifyContent="space-between"
      >
        <Box gap={3} alignItems="center">
          <Box gap={1} alignItems="center">
            <Mascot />
            <Text bold color={theme.colors.accentSecondary}>KORA</Text>
          </Box>
          
          <Box gap={1}>
            <TabItem 
              label="Dashboard" 
              icon={theme.icons.dashboard} 
              isActive={view === 'dashboard'} 
              isFocused={activePane === 'tabs' && view === 'dashboard'}
              theme={theme} 
              shortcut="D"
            />
            <TabItem 
              label="Tasks" 
              icon={theme.icons.task} 
              isActive={view === 'kanban'} 
              isFocused={activePane === 'tabs' && view === 'kanban'}
              theme={theme} 
              shortcut="T"
            />
            <TabItem 
              label="Knowledge" 
              icon={theme.icons.knowledge} 
              isActive={view === 'knowledge'} 
              isFocused={activePane === 'tabs' && view === 'knowledge'}
              theme={theme} 
              shortcut="K"
            />
          </Box>
        </Box>

        <Box gap={2} alignItems="center">
          <Box gap={1}>
            <Text color={theme.colors.textDim}>{repoName}</Text>
            <Text color={theme.colors.cancelled}> {branch}</Text>
          </Box>
          <Box borderStyle="round" borderColor={theme.colors.border} paddingX={1}>
            <Text color={theme.colors.accentSecondary}>{new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
          </Box>
        </Box>
      </Box>

      {/* SEARCH BAR (always visible when active) */}
      {activePane === 'search' && (
        <Search
          query={searchQuery}
          onChange={setSearchQuery}
          onSubmit={() => { setActivePane('board'); setSearchQuery(''); }}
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

        {/* BOARD or TIMELINE or KNOWLEDGE or DASHBOARD */}
        <Box flexDirection="column" width={boardWidth} flexGrow={1}>
          {view === 'dashboard' ? (
            <Dashboard
              tasks={filteredTasks}
              knowledge={knowledge}
              width={boardWidth}
              height={contentHeight}
            />
          ) : view === 'timeline' ? (
            <Timeline
              tasks={filteredTasks}
              width={boardWidth}
              height={contentHeight}
              selectedRow={selectedTimelineRow}
            />
          ) : view === 'knowledge' ? (
            <KnowledgeBase
              knowledge={knowledge}
              selectedIndex={selectedKnowledgeIndex}
              width={boardWidth}
              height={contentHeight}
              activePane={activePane}
              isEditing={activePane === 'knowledge-edit'}
              onCancel={() => setActivePane('knowledge-list')}
              onSave={async (patch) => {
                const current = knowledge[selectedKnowledgeIndex]!;
                await updateKnowledge(current.id, { ...patch, _filePath: current._filePath } as any);
                await refresh();
                setActivePane('knowledge-list');
              }}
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
      </Box>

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
            width={48}
            backgroundColor="#000000"
          >
            <Box justifyContent="center" marginBottom={1}>
              <Text bold color={theme.colors.accent}>💬 Quick Comment: {currentTask.id}</Text>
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
      {isCommandPaletteOpen && (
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
              // ─── 1. Navigation (Always show) ───
              [
                { id: 'view-dashboard', label: 'View Dashboard', category: 'Navigation', handler: () => { setView('dashboard'); setActivePane('dashboard'); } },
                { id: 'view-tasks', label: 'View Task Board', category: 'Navigation', handler: () => { setView('kanban'); setActivePane('board'); } },
                { id: 'view-knowledge', label: 'View Knowledge Base', category: 'Navigation', handler: () => { setView('knowledge'); setActivePane('knowledge-list'); } },
              ],

              // ─── 2. View-Specific Global Actions ───
              view === 'kanban' ? [
                { id: 'new-task', label: 'Create New Task', category: 'Tasks', handler: () => setIsCreatingTask(true) },
                { id: 'toggle-compact', label: 'Toggle Compact Cards', category: 'Tasks', handler: () => setCompactCards(v => !v) },
              ] : [],

              view === 'knowledge' ? [
                { id: 'refresh-k', label: 'Refresh Knowledge Base', category: 'Knowledge', handler: () => refresh() },
              ] : [],

              // ─── 3. Context-Specific Edits (Task selected) ───
              (view === 'kanban' && currentTask) ? ([
                { id: 'rename-task', label: 'Rename Task (inline)', category: 'Edit Task', handler: () => { setIsInlineEditing(true); setEditingTitle(currentTask.title); } },
                { id: 'quick-comment-task', label: 'Quick Comment', category: 'Edit Task', handler: () => { setIsQuickCommenting(true); setQuickComment(''); } },
                { id: 'edit-task-full', label: 'Full Edit Overlay', category: 'Edit Task', handler: () => setActivePane('edit') },
              ] as Command[]).concat(
                COLUMNS.map(s => ({
                  id: `move-${s}`,
                  label: `Move to ${s}`,
                  category: 'Status',
                  handler: () => {
                    updateTask(currentTask.id, { status: s as any, _filePath: currentTask._filePath }).then(() => refresh(true));
                  }
                }))
              ).concat(
                (['high', 'medium', 'low'] as const).map(p => ({
                  id: `priority-${p}`,
                  label: `Set priority to ${p}`,
                  category: 'Priority',
                  handler: () => {
                    updateTask(currentTask.id, { priority: p, _filePath: currentTask._filePath }).then(() => refresh(true));
                  }
                }))
              ) : [],

              // ─── 4. Context-Specific Edits (Knowledge selected) ───
              (view === 'knowledge' && knowledge[selectedKnowledgeIndex]) ? [
                { 
                  id: 'edit-knowledge', 
                  label: `Edit: ${knowledge[selectedKnowledgeIndex]?.title}`, 
                  category: 'Edit Knowledge', 
                  handler: () => setActivePane('knowledge-edit') 
                },
              ] : [],

              // ─── 5. Appearance (Global) ───
              ['default', 'dracula', 'matrix'].map((t) => ({
                id: `theme-${t}`,
                label: `Switch to ${t === 'default' ? 'Tokyo Night' : t} theme`,
                category: 'Appearance',
                handler: () => setTheme(t),
              }))
            )}
          />
        </Box>
      )}

      {/* STATUS BAR */}
      <Box height={3} borderTop borderStyle="single" borderColor={theme.colors.border} paddingX={2} justifyContent="space-between" alignItems="center">
        <Text color={theme.colors.textDim} dimColor={theme.isDim}>
          {activePane === 'dashboard'
            ? '[T] Tasks  [K] Knowledge  [q] Quit  [?] Help'
            : activePane === 'board'
            ? '[j/k/h/l] move  [D] Dashboard  [K] Knowledge  [:] Palette  [n] New'
            : activePane.startsWith('knowledge')
            ? '[j/k] select  [h/l] panels  [D] Dashboard  [T] Tasks'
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

            <HelpRow keys="c" desc="Quick Comment" />
            <HelpRow keys="1-6" desc="Move to Status" />
            <HelpRow keys="Esc" desc="Close pane / cancel" />
            <HelpRow keys="z" desc="Toggle compact mode" />
            <HelpRow keys="n" desc="New task" />
            <HelpRow keys="/" desc="Search / filter" />
            <HelpRow keys="s" desc="Toggle Projects Sidebar" />
            <HelpRow keys="D" desc="Go to Dashboard" />
            <HelpRow keys="T" desc="Go to Task Board" />
            <HelpRow keys="K" desc="Go to Knowledge Base" />
            <HelpRow keys="p" desc="Toggle project visibility" />
            <HelpRow keys="r" desc="Refresh" />
            <HelpRow keys="?" desc="This help" />
            <HelpRow keys="q" desc="Quit" />
            <Box marginTop={1} justifyContent="center">
              <Text color={theme.colors.textDim}>KORA dev build 1.1.2</Text>
            </Box>
          </Box>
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
function TabItem({ label, icon, isActive, isFocused, theme, shortcut }: { label: string, icon: string, isActive: boolean, isFocused: boolean, theme: any, shortcut: string }) {
  return (
    <Box 
      paddingX={2} 
      backgroundColor={isFocused ? theme.colors.accent : isActive ? theme.colors.bgActive : undefined}
      borderStyle="round"
      borderColor={isFocused ? theme.colors.accentSecondary : isActive ? theme.colors.borderActive : theme.colors.bgHeader}
    >
      <Text color={isFocused ? theme.colors.bgHeader : isActive ? theme.colors.textActive : theme.colors.textDim} bold={isActive || isFocused}>
        {icon} {label} <Text color={isFocused ? theme.colors.bgHeader : isActive ? theme.colors.accentSecondary : theme.colors.cancelled}>({shortcut})</Text>
      </Text>
    </Box>
  );
}
