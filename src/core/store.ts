import fs from 'fs';
import path from 'path';
import yaml from 'js-yaml';
import matter from 'gray-matter';
import { TaskSchema, type Task, type Status, type Priority, type Comment } from './task.js';
import { KnowledgeSchema, type Knowledge } from './knowledge.js';
import { generateTaskId, generateKnowledgeId } from './ids.js';
import { discoverWorkspaces, WorkspaceConfig } from './discovery.js';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface TaskFilter {
  status?: Status | Status[];
  assignee?: string;
  labels?: string[];
  priority?: Priority;
  available?: boolean; // unassigned + all depends_on are done
  folder?: string;
}

export interface TaskEvent {
  event: 'task.created' | 'task.updated' | 'task.completed' | 'task.deleted';
  id: string;
  title?: string;
  status?: string;
  at: string;
  actor?: string;
}

// ─── Path Helpers ─────────────────────────────────────────────────────────────

const EXCLUDED_DIRS = new Set(['.locks', '.git', 'node_modules']);

export function getTasksDir(cwd?: string): string {
  return path.join(cwd ?? process.cwd(), '.kora', 'tasks');
}

export function getWikiDir(cwd?: string): string {
  return path.join(cwd ?? process.cwd(), '.kora', 'wiki');
}

function slugify(title: string): string {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 40);
}

function taskFilename(id: string, title: string): string {
  return `${id}-${slugify(title)}.md`;
}

// ─── Scan ─────────────────────────────────────────────────────────────────────

function scanDir(
  dir: string, 
  results: Array<{ filePath: string; data: unknown; mtime?: string }>,
  prefix: string = 'TASK-'
): void {
  if (!fs.existsSync(dir)) return;

  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      if (!EXCLUDED_DIRS.has(entry.name)) {
        scanDir(path.join(dir, entry.name), results, prefix);
      }
    } else if (entry.name.startsWith(prefix) && entry.name.endsWith('.md')) {
      const filePath = path.join(dir, entry.name);
      try {
        const raw = fs.readFileSync(filePath, 'utf8');
        let data: any;
        let description = '';
        const parsed = matter(raw);
        data = parsed.data;
        description = parsed.content.trim() || '';
        
        if (data && typeof data === 'object' && 'id' in data) {
          if (!('description' in data) || !data.description) {
            data.description = description;
          }
          const mtime = fs.statSync(filePath).mtime.toISOString();
          results.push({ filePath, data, mtime });
        }
      } catch { /* skip malformed files */ }
    }
  }
}

// ─── Read Operations ──────────────────────────────────────────────────────────

export async function listTasks(
  filter?: TaskFilter,
  cwd?: string,
  projectName?: string,
): Promise<Task[]> {
  const tasksDir = getTasksDir(cwd);
  const raw: Array<{ filePath: string; data: unknown; mtime?: string }> = [];
  scanDir(tasksDir, raw);

  const allTasks: Task[] = [];
  for (const { filePath, data } of raw) {
    const result = TaskSchema.safeParse(data);
    if (result.success) {
      const task = result.data as Task;
      if (projectName) {
        task._project = projectName;
      }
      task._filePath = filePath;
      if (raw[allTasks.length]?.mtime) {
        task._mtime = (raw[allTasks.length] as any).mtime;
      }
      allTasks.push(task);
    }
  }

  if (!filter) return allTasks;

  return allTasks.filter(t => {
    if (filter.status) {
      const statuses = Array.isArray(filter.status) ? filter.status : [filter.status];
      if (!statuses.includes(t.status)) return false;
    }
    if (filter.priority && t.priority !== filter.priority) return false;
    if (filter.assignee && t.assigned_to.id !== filter.assignee) return false;
    if (filter.labels?.length) {
      if (!filter.labels.every(l => t.labels.includes(l))) return false;
    }
    if (filter.available) {
      if (t.assigned_to.type !== 'unassigned') return false;
      if (t.status === 'done' || t.status === 'cancelled') return false;
      // Check all depends_on are done
      if (t.depends_on.length > 0) {
        const doneIds = new Set(allTasks.filter(x => x.status === 'done').map(x => x.id));
        if (!t.depends_on.every(dep => doneIds.has(dep))) return false;
      }
    }
    return true;
  });
}

export async function listAllWorkspaceTasks(workspaces: WorkspaceConfig[], filter?: TaskFilter): Promise<Task[]> {
  const promises = workspaces.map(ws => listTasks(filter, ws.path, ws.name));
  const results = await Promise.all(promises);
  return results.flat();
}

export async function getTask(id: string, cwd?: string): Promise<Task | null> {
  const filePath = await findTaskFile(id, cwd);
  if (!filePath) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    let data: any;
    if (filePath.endsWith('.md')) {
      const parsed = matter(raw);
      data = { ...parsed.data, description: parsed.content.trim() || '' };
    } else {
      data = yaml.load(raw);
    }
    const result = TaskSchema.parse(data);
    const task = result as Task;
    task._filePath = filePath;
    task._mtime = fs.statSync(filePath).mtime.toISOString();
    return task;
  } catch (e) {
    if (e instanceof Error) console.error(e);
    return null;
  }
}

export async function findTaskFile(id: string, cwd?: string): Promise<string | null> {
  const tasksDir = getTasksDir(cwd);
  const raw: Array<{ filePath: string; data: unknown }> = [];
  scanDir(tasksDir, raw);

  for (const { filePath, data } of raw) {
    if (data && typeof data === 'object' && 'id' in data && (data as Record<string, unknown>).id === id) {
      return filePath;
    }
  }
  return null;
}

// ─── Read Operations (Knowledge) ──────────────────────────────────────────────

export async function listKnowledge(
  cwd?: string,
  projectName?: string,
): Promise<Knowledge[]> {
  const wikiDir = getWikiDir(cwd);
  const raw: Array<{ filePath: string; data: unknown; mtime?: string }> = [];
  scanDir(wikiDir, raw, 'KNOWLEDGE-');

  const allKnowledge: Knowledge[] = [];
  for (const { filePath, data } of raw) {
    const result = KnowledgeSchema.safeParse(data);
    if (result.success) {
      const entry = result.data as Knowledge;
      if (projectName) {
        entry._project = projectName;
      }
      entry._filePath = filePath;
      if (raw[allKnowledge.length]?.mtime) {
        entry._mtime = (raw[allKnowledge.length] as any).mtime;
      }
      allKnowledge.push(entry);
    }
  }

  return allKnowledge;
}

export async function getKnowledge(id: string, cwd?: string): Promise<Knowledge | null> {
  const filePath = await findKnowledgeFile(id, cwd);
  if (!filePath) return null;
  try {
    const raw = fs.readFileSync(filePath, 'utf8');
    const parsed = matter(raw);
    const data = { ...parsed.data, description: parsed.content.trim() || '' };
    const result = KnowledgeSchema.parse(data);
    const entry = result as Knowledge;
    entry._filePath = filePath;
    entry._mtime = fs.statSync(filePath).mtime.toISOString();
    return entry;
  } catch (e) {
    if (e instanceof Error) console.error(e);
    return null;
  }
}

export async function findKnowledgeFile(id: string, cwd?: string): Promise<string | null> {
  const wikiDir = getWikiDir(cwd);
  const raw: Array<{ filePath: string; data: unknown }> = [];
  scanDir(wikiDir, raw, 'KNOWLEDGE-');

  for (const { filePath, data } of raw) {
    if (data && typeof data === 'object' && 'id' in data && (data as Record<string, unknown>).id === id) {
      return filePath;
    }
  }
  return null;
}

// ─── Write Operations (Atomic) ────────────────────────────────────────────────

function atomicWrite(filePath: string, obj: any): void {
  const tmp = `${filePath}.tmp`;
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  
// Strip ephemeral runtime fields like _project, _filePath, _mtime
  // Also strip undefined fields which js-yaml cannot dump
  const cleanObj = JSON.parse(JSON.stringify(obj));
  delete cleanObj._project;
  delete cleanObj._filePath;
  delete cleanObj._mtime;

  if (filePath.endsWith('.md')) {
    const { description, ...frontmeta } = cleanObj;
    const content = matter.stringify(description || '', frontmeta);
    fs.writeFileSync(tmp, content, 'utf8');
  } else {
    const content = yaml.dump(cleanObj, { lineWidth: 120, noRefs: true });
    fs.writeFileSync(tmp, content, 'utf8');
  }
  
  fs.renameSync(tmp, filePath);
}

export async function createKnowledge(
  input: Omit<Knowledge, 'id' | 'created_at' | 'updated_at'>,
  cwd?: string,
): Promise<Knowledge> {
  const now = new Date().toISOString();
  const id = generateKnowledgeId();

  const entry: Knowledge = KnowledgeSchema.parse({
    ...input,
    id,
    created_at: now,
    updated_at: now,
  });

  const wikiDir = getWikiDir(cwd);
  const filePath = path.join(wikiDir, taskFilename(id, entry.title));

  atomicWrite(filePath, entry);
  return { ...entry, _filePath: filePath };
}

export async function updateKnowledge(
  id: string,
  patch: Partial<Knowledge>,
  cwd?: string,
): Promise<Knowledge> {
  const filePath = (patch as any)._filePath ?? await findKnowledgeFile(id, cwd);
  if (!filePath) throw new Error(`Knowledge entry ${id} not found`);

  const raw = fs.readFileSync(filePath, 'utf8');
  const parsed = matter(raw);
  const data = { ...parsed.data, description: parsed.content.trim() || '' };
  const existing = KnowledgeSchema.parse(data);
  const updated: Knowledge = KnowledgeSchema.parse({
    ...existing,
    ...patch,
    id: existing.id, // never overwrite id
    updated_at: new Date().toISOString(),
  });

  atomicWrite(filePath, updated);
  return { ...updated, _filePath: filePath };
}

export async function createTask(
  input: Omit<Task, 'id' | 'created_at' | 'updated_at'> & {
    folder?: string;
  },
  cwd?: string,
): Promise<Task> {
  const now = new Date().toISOString();
  const id = generateTaskId();

  const task: Task = TaskSchema.parse({
    ...input,
    id,
    created_at: now,
    updated_at: now,
  });

  const tasksDir = getTasksDir(cwd);
  const folder = (input as { folder?: string }).folder ?? 'misc';
  const dir = path.join(tasksDir, folder);
  const filePath = path.join(dir, taskFilename(id, task.title));

  atomicWrite(filePath, task);
  return { ...task, _filePath: filePath };
}

export async function updateTask(
  id: string,
  patch: Partial<Task>,
  cwd?: string,
): Promise<Task> {
  const filePath = (patch as any)._filePath ?? await findTaskFile(id, cwd);
  if (!filePath) throw new Error(`Task ${id} not found`);

  const raw = fs.readFileSync(filePath, 'utf8');
  let data: any;
  if (filePath.endsWith('.md')) {
    const parsed = matter(raw);
    data = { ...parsed.data, description: parsed.content.trim() || '' };
  } else {
    data = yaml.load(raw);
  }
  const existing = TaskSchema.parse(data);
  const updated: Task = TaskSchema.parse({
    ...existing,
    ...patch,
    id: existing.id, // never overwrite id
    updated_at: new Date().toISOString(),
  });

  atomicWrite(filePath, updated);
  return { ...updated, _filePath: filePath };
}

export async function appendComment(
  id: string,
  comment: Comment,
  cwd?: string,
  filePathOrTask?: string | Task,
): Promise<Task> {
  let filePath: string | null = null;
  if (typeof filePathOrTask === 'string') {
    filePath = filePathOrTask;
  } else if (filePathOrTask && typeof filePathOrTask === 'object' && (filePathOrTask as any)._filePath) {
    filePath = (filePathOrTask as any)._filePath;
  }
  
  if (!filePath) {
    filePath = await findTaskFile(id, cwd);
  }
  
  if (!filePath) throw new Error(`Task ${id} not found`);

  const rawStr = fs.readFileSync(filePath, 'utf8');
  let data: any;
  if (filePath.endsWith('.md')) {
    const parsed = matter(rawStr);
    data = { ...parsed.data, description: parsed.content.trim() || '' };
  } else {
    data = yaml.load(rawStr);
  }
  const existing = TaskSchema.parse(data);
  const updated: Task = {
    ...existing,
    comments: [...existing.comments, comment],
    updated_at: new Date().toISOString(),
  };

  atomicWrite(filePath, updated);
  return updated;
}
