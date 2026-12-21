// git, run as a child process in one repository. Every work branch is read from and pushed to the
// remote: a branch is cut from what the remote has, never from a local copy that may be behind.
import { execFileSync } from 'node:child_process';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

/**
 * One git command in `cwd`, its output as git wrote it; null when it fails or git is missing. For a
 * question whose failure is an answer: a file not at that commit, a folder that is no repository.
 */
export function gitOut(cwd: string, args: string[], input?: string): string | null {
  try {
    return execFileSync('git', args, {
      cwd,
      input,
      encoding: 'utf8',
      stdio: [input === undefined ? 'ignore' : 'pipe', 'pipe', 'ignore'],
      maxBuffer: 256 * 1024 * 1024,
    });
  } catch {
    return null;
  }
}

/** How one git command runs: what it reads on stdin, extra environment, and whether a failure returns null. */
export interface RunOptions {
  input?: string;
  env?: Record<string, string>;
  allowFail?: boolean;
}

export class Git {
  cwd: string;
  remote: string;
  constructor(cwd: string, remote = 'origin') {
    this.cwd = cwd;
    this.remote = remote;
  }

  /** Its trimmed output; with `allowFail`, null when git fails. */
  run(args: string[], opts?: RunOptions & { allowFail?: false }): string;
  run(args: string[], opts: RunOptions): string | null;
  run(args: string[], { input, env, allowFail = false }: RunOptions = {}): string | null {
    try {
      return execFileSync('git', args, {
        cwd: this.cwd,
        input,
        env: env ? { ...process.env, ...env } : process.env,
        encoding: 'utf8',
        stdio: ['pipe', 'pipe', 'pipe'],
      }).trim();
    } catch (e) {
      if (allowFail) return null;
      const err = e as { stderr?: string | Buffer; message?: string };
      const msg = (err.stderr || err.message || '').toString().trim();
      throw new Error(`git ${args.join(' ')}: ${msg}`);
    }
  }

  fetch(): void {
    this.run(['fetch', '--prune', this.remote]);
  }

  /** The remote's branches, as names without the remote. */
  remoteBranches(): string[] {
    const out = this.run(['for-each-ref', '--format=%(refname)', `refs/remotes/${this.remote}/`]);
    return out
      .split('\n')
      .filter(Boolean)
      .map((r) => r.slice(`refs/remotes/${this.remote}/`.length))
      .filter((b) => b !== 'HEAD');
  }

  /** The commit a remote branch points to, or null. */
  remoteSha(branch: string): string | null {
    return this.run(['rev-parse', '--verify', '--quiet', `refs/remotes/${this.remote}/${branch}^{commit}`], { allowFail: true }) || null;
  }

  /**
   * A commit for a ref: a branch name from the remote first, else the ref as given. `HEAD` and a
   * commit hash are always the local ones: the remote's `HEAD` is its default branch, not the commit
   * checked out here (the head of a PR in CI).
   */
  sha(ref: string): string | null {
    const local = (): string | null => this.run(['rev-parse', '--verify', '--quiet', `${ref}^{commit}`], { allowFail: true }) || null;
    if (ref === 'HEAD' || /^[0-9a-f]{7,40}$/i.test(ref)) return local();
    return this.remoteSha(ref) || local();
  }

  currentBranch(): string {
    return this.run(['rev-parse', '--abbrev-ref', 'HEAD']);
  }

  /** Paths under a folder at a commit. */
  paths(commit: string, dir: string): string[] {
    return this.run(['ls-tree', '-r', '--name-only', commit, '--', dir]).split('\n').filter(Boolean);
  }

  /** A file's text at a commit, or null. */
  show(commit: string, path: string): string | null {
    return this.run(['show', `${commit}:${path}`], { allowFail: true });
  }

  isAncestor(a: string, b: string): boolean {
    return this.run(['merge-base', '--is-ancestor', a, b], { allowFail: true }) !== null;
  }

  mergeBase(a: string, b: string): string | null {
    return this.run(['merge-base', a, b], { allowFail: true });
  }

  /** The commits on `head` that `base` lacks. */
  only(head: string, base: string): string[] {
    return this.run(['rev-list', `${base}..${head}`])
      .split('\n')
      .filter(Boolean);
  }

  /** Files changed on `head` since it left `base`. */
  changedFiles(head: string, base: string): string[] {
    return this.run(['diff', '--name-only', `${base}...${head}`])
      .split('\n')
      .filter(Boolean);
  }

  /** A commit on `parent` that adds or replaces files, made without touching the working tree. */
  commitFiles(parent: string, files: Record<string, string>, message: string): string {
    const dir = mkdtempSync(join(tmpdir(), 'pedd-index-'));
    const env = { GIT_INDEX_FILE: join(dir, 'index') };
    try {
      this.run(['read-tree', parent], { env });
      for (const [path, text] of Object.entries(files)) {
        const blob = this.run(['hash-object', '-w', '--stdin'], { input: text });
        this.run(['update-index', '--add', '--cacheinfo', `100644,${blob},${path}`], { env });
      }
      const tree = this.run(['write-tree'], { env });
      return this.run(['commit-tree', tree, '-p', parent, '-m', message]);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }

  /** Creates the remote branch at a commit; fails, returning false, when the name exists there. */
  pushNew(commit: string, branch: string): boolean {
    return (
      this.run(['push', '--quiet', `--force-with-lease=refs/heads/${branch}:`, this.remote, `${commit}:refs/heads/${branch}`], {
        allowFail: true,
      }) !== null
    );
  }

  deleteRemote(branch: string): void {
    this.run(['push', '--quiet', this.remote, '--delete', branch]);
  }

  /** A local branch tracking the remote one, made or moved there. */
  track(branch: string): void {
    if (this.run(['rev-parse', '--verify', '--quiet', `refs/heads/${branch}`], { allowFail: true })) return;
    this.run(['branch', '--quiet', '--track', branch, `${this.remote}/${branch}`]);
  }
}
