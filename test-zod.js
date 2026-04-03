import { TaskSchema } from './dist/core/task.js';
const data = {
  id: "TASK-0010",
  title: "test",
  status: "todo",
  assigned_to: "unassigned"
};
const result = TaskSchema.safeParse(data);
if (!result.success) {
  console.log(result.error);
}
