import { simpleGit, type SimpleGit } from 'simple-git';
import path from 'path';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface GitCommit {
  hash: string;
  date: string;
  message: string;
  author: string;
}

// ─── Git Instance ─────────────────────────────────────────────────────────────

let _git: SimpleGit | null = null;

export function getGit(cwd?: string): SimpleGit {
  if (cwd) return simpleGit({ baseDir: cwd });
  if (!_git) _git = simpleGit({ baseDir: process.cwd() });
  return _git!;
}

// ─── Repo Checks ─────────────────────────────────────────────────────────────

export async function isGitRepo(cwd?: string): Promise<boolean> {
  try {
    await getGit(cwd).revparse(['--git-dir']);
    return true;
  } catch {
    return false;
  }
}

export async function getRepoName(cwd?: string): Promise<string> {
  try {
    const remotes = await getGit(cwd).getRemotes(true);
    const origin = remotes.find(r => r.name === 'origin');
    if (origin?.refs?.fetch) {
      const m = origin.refs.fetch.match(/\/([^/]+?)(?:\.git)?$/);
      if (m?.[1]) return m[1];
    }
  } catch { /* ignore */ }
  return path.basename(cwd ?? process.cwd());
}

export async function getCurrentBranch(cwd?: string): Promise<string> {
  try {
    return (await getGit(cwd).revparse(['--abbrev-ref', 'HEAD'])).trim();
  } catch {
    return 'main';
  }
}

// ─── Commits ──────────────────────────────────────────────────────────────────

export async function commitTaskChange(
  files: string[],
  message: string,
  options?: { noCommit?: boolean; cwd?: string },
): Promise<void> {
  if (options?.noCommit) return;
  if (!(await isGitRepo(options?.cwd))) return;
  try {
    const git = getGit(options?.cwd);
    await git.add(files);
    const status = await git.status();
    if (status.staged.length === 0) return; // nothing to commit
    await git.commit(message);
  } catch {
    // Silently ignore — git errors should not break core workflow
  }
}

export async function getRecentTaskCommits(
  limit = 20,
  cwd?: string,
): Promise<GitCommit[]> {
  try {
    if (!(await isGitRepo(cwd))) return [];
    const log = await getGit(cwd).log({
      '--max-count': String(limit),
    });
    return log.all
      .filter(c => c.message.startsWith('task:'))
      .map(c => ({
        hash: c.hash,
        date: c.date,
        message: c.message,
        author: c.author_name,
      }));
  } catch {
    return [];
  }
}

export async function pullLatest(cwd?: string): Promise<void> {
  try {
    if (!(await isGitRepo(cwd))) return;
    await getGit(cwd).pull();
  } catch { /* ignore */ }
}
