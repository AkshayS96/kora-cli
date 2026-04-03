import fs from 'fs';
import path from 'path';
import matter from 'gray-matter';
import { TaskSchema } from './src/core/task.js';

function scanDir(dir, results) {
  if (!fs.existsSync(dir)) return;
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.isDirectory()) {
      scanDir(path.join(dir, entry.name), results);
    } else if (entry.name.startsWith('TASK-') && entry.name.endsWith('.md')) {
      const filePath = path.join(dir, entry.name);
      try {
        const raw = fs.readFileSync(filePath, 'utf8');
        const parsed = matter(raw);
        results.push({ filePath, data: { ...parsed.data, description: parsed.content.trim() } });
      } catch (e) {
        console.error(`Error reading ${filePath}:`, e.message);
      }
    }
  }
}

const tasksDir = path.join(process.cwd(), '.tasks');
const raw = [];
scanDir(tasksDir, raw);

console.log(`Found ${raw.length} task files matching TASK-*.md`);

for (const { filePath, data } of raw) {
  const result = TaskSchema.safeParse(data);
  if (!result.success) {
    console.log(`Validation FAILED for ${filePath}:`);
    console.log(JSON.stringify(result.error.format(), null, 2));
  }
}

// Check if EPIC- files are found
const allFiles = fs.readdirSync(path.join(tasksDir, 'epics'));
console.log('Files in epics/ folder:', allFiles);
const matchingEpics = allFiles.filter(f => f.startsWith('TASK-') && f.endsWith('.md'));
console.log('Matching tasks in epics/ folder:', matchingEpics);
