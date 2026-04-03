export type TaskStatus = 'todo' | 'in-progress' | 'review' | 'done';

export interface Task {
  id: string;
  title: string;
  status: TaskStatus;
  assignee?: string;
  tags?: string[];
  dependencies?: string[];
  blocked_by?: string[];
  folder?: string;
  isLocal: boolean;
  content: string; // Markdown body
  filepath: string; // Absolute or relative path to the markdown file
}
