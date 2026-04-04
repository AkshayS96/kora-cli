import fs from 'fs';
import path from 'path';

export interface WorkspaceConfig {
  name: string;
  path: string; // The absolute path to the directory containing `.tasks`
}

/**
 * Perform a fast, limited-depth recursive search for directories that contain a `.tasks` folder.
 * Used to implement Zero-Config multiple project navigation.
 */
export function discoverWorkspaces(startDir: string, maxDepth: number = 2): WorkspaceConfig[] {
  const workspaces: WorkspaceConfig[] = [];
  const ignored = new Set(['node_modules', '.git', 'dist', 'build', '.tasks', '.kora']);

  function walk(currentDir: string, currentDepth: number) {
    if (currentDepth > maxDepth) return;
    if (!fs.existsSync(currentDir)) return;

    try {
      const entries = fs.readdirSync(currentDir, { withFileTypes: true });
      
      // Check if this dir itself HAS a .kora/tasks folder
      const hasTasks = fs.existsSync(path.join(currentDir, '.kora', 'tasks'));
      if (hasTasks) {
        // Name is the basename of the directory; if we are exactly at startDir, name it "root" or the basename.
        const name = path.basename(currentDir) || 'root';
        workspaces.push({ name, path: currentDir });
      }

      // Descend into subdirectories
      for (const entry of entries) {
        if (entry.isDirectory() && !ignored.has(entry.name) && !entry.name.startsWith('.')) {
          walk(path.join(currentDir, entry.name), currentDepth + 1);
        }
      }
    } catch {
      // Ignore permission denied errors, etc.
    }
  }

  // Always check the current startDir first explicitly
  walk(startDir, 0);

  // If no workspaces found natively inside subdirectories, we assume the environment is not a monorepo
  // and we just return the root directory itself to ensure single-repo projects still boot perfectly.
  if (workspaces.length === 0) {
    workspaces.push({ name: path.basename(startDir) || 'root', path: startDir });
  }

  return workspaces;
}
