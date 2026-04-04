import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { Task, TaskStatus } from './types.js';

const TASKS_DIR = path.join(process.cwd(), '.kora', 'tasks');
const LOCAL_DIR = path.join(TASKS_DIR, 'local');

export function initTasksDir() {
  if (!fs.existsSync(TASKS_DIR)) {
    fs.mkdirSync(TASKS_DIR, { recursive: true });
  }
  if (!fs.existsSync(LOCAL_DIR)) {
    fs.mkdirSync(LOCAL_DIR, { recursive: true });
  }
  const gitignorePath = path.join(process.cwd(), '.gitignore');
  if (fs.existsSync(gitignorePath)) {
    const gitignore = fs.readFileSync(gitignorePath, 'utf8');
    if (!gitignore.includes('.kora/tasks/local')) {
      fs.appendFileSync(gitignorePath, '\n# Agent Tasks Local\n.kora/tasks/local/\n');
    }
  } else {
    fs.writeFileSync(gitignorePath, '# Agent Tasks Local\n.kora/tasks/local/\n', 'utf8');
  }
}

function scanDir(dir: string, isLocal: boolean, folder: string = ''): Task[] {
  if (!fs.existsSync(dir)) return [];
  const files = fs.readdirSync(dir);
  const tasks: Task[] = [];
  
  for (const file of files) {
    const fullPath = path.join(dir, file);
    const stat = fs.statSync(fullPath);
    if (stat.isDirectory()) {
      if (dir === TASKS_DIR && file === 'local') continue;
      if (file === 'archive' || file === '.git') continue;
      
      tasks.push(...scanDir(fullPath, isLocal, folder ? path.join(folder, file) : file));
    } else if (file.endsWith('.md')) {
      try {
        const content = fs.readFileSync(fullPath, 'utf8');
        const parsed = matter(content);
        tasks.push({
          id: parsed.data.id || path.basename(file, '.md'),
          title: parsed.data.title || 'Untitled',
          status: (parsed.data.status as TaskStatus) || 'todo',
          assignee: parsed.data.assignee,
          tags: parsed.data.tags || [],
          dependencies: parsed.data.dependencies || [],
          blocked_by: parsed.data.blocked_by || [],
          folder: folder || undefined,
          isLocal,
          content: parsed.content,
          filepath: fullPath
        });
      } catch (err) {
        console.error(`Failed to parse task file: ${fullPath}`, err);
      }
    }
  }
  return tasks;
}

export function getAllTasks(): Task[] {
  const shared = scanDir(TASKS_DIR, false);
  const local = scanDir(LOCAL_DIR, true);
  return [...shared, ...local];
}

export function getFolders(): { name: string; isLocal: boolean }[] {
  const folders: { name: string; isLocal: boolean }[] = [];
  
  const getSubfolders = (dir: string, isLocal: boolean, parentFolder: string = '') => {
    if (!fs.existsSync(dir)) return;
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      if (entry.isDirectory()) {
        if (dir === TASKS_DIR && entry.name === 'local') continue;
        if (entry.name === 'archive' || entry.name === '.git') continue;
        const currentFolder = parentFolder ? path.join(parentFolder, entry.name) : entry.name;
        folders.push({ name: currentFolder, isLocal });
        getSubfolders(path.join(dir, entry.name), isLocal, currentFolder);
      }
    }
  };

  getSubfolders(TASKS_DIR, false);
  getSubfolders(LOCAL_DIR, true);
  
  return folders;
}

export function saveTask(task: Task) {
  const baseDir = task.isLocal ? LOCAL_DIR : TASKS_DIR;
  const targetDir = task.folder ? path.join(baseDir, task.folder) : baseDir;
  if (!fs.existsSync(targetDir)) {
    fs.mkdirSync(targetDir, { recursive: true });
  }
  
  if (!task.id) {
    task.id = generateTaskId();
  }
  
  const targetPath = task.filepath || path.join(targetDir, `${task.id}.md`);
  
  const frontmatter = {
    id: task.id,
    title: task.title,
    status: task.status,
    ...(task.assignee ? { assignee: task.assignee } : {}),
    ...(task.folder ? { folder: task.folder } : {}),
    ...(task.tags && task.tags.length > 0 ? { tags: task.tags } : {}),
    ...(task.dependencies && task.dependencies.length > 0 ? { dependencies: task.dependencies } : {}),
    ...(task.blocked_by && task.blocked_by.length > 0 ? { blocked_by: task.blocked_by } : {})
  };
  
  const content = matter.stringify(task.content || '', frontmatter);
  fs.writeFileSync(targetPath, content, 'utf8');
  task.filepath = targetPath;
}

export function generateTaskId(): string {
  const tasks = getAllTasks();
  const ids = new Set(tasks.map(t => t.id));
  let id: string;
  do {
    id = `TASK-${Math.floor(Math.random() * 10000).toString().padStart(4, '0')}`;
  } while (ids.has(id));
  return id;
}

export function getTaskById(id: string): Task | undefined {
  const tasks = getAllTasks();
  return tasks.find(t => t.id === id);
}

export function checkDependencies(task: Task, allTasks: Task[]): boolean {
  if (!task.dependencies || task.dependencies.length === 0) return true;
  for (const depId of task.dependencies) {
    const dep = allTasks.find(t => t.id === depId);
    if (!dep || dep.status !== 'done') {
      return false;
    }
  }
  return true;
}
