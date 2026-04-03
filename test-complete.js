import { getConfig } from './dist/config/load.js';
import { getTask, updateTask } from './dist/core/store.js';

console.log("Start");
async function run() {
  console.log("Getting task");
  const task = await getTask("t_cnIZvzd1bn");
  console.log("Task fetched: ", task?.title);
  
  console.log("Getting config");
  const config = getConfig();
  console.log("Config loaded");
  
  console.log("Updating task");
  const updated = await updateTask("t_cnIZvzd1bn", { status: 'done' });
  console.log("Task updated!");
}

run().catch(console.error);
