import fs from 'fs';
import matter from 'gray-matter';
import { TaskSchema } from './dist/core/task.js';

const raw = fs.readFileSync('.tasks/core/TASK-0010-task-schema.md', 'utf8');
const parsed = matter(raw);
const data = { ...parsed.data, description: parsed.content.trim() };
const result = TaskSchema.safeParse(data);
if (!result.success) {
  console.log(JSON.stringify(result.error.issues, null, 2));
} else {
  console.log('SUCCESS');
}
