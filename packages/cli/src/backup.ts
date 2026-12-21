// Before pedd changes a file a person may have edited, a copy of it goes to .pedd/backups/<when>/; the last
// five folders are kept.
import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync } from 'node:fs';
import { dirname, join } from 'node:path';

const KEEP = 5;

/** The folder name of a moment, to the second: `2026-12-21T15-20-13`. */
export const stampOf = (now: Date): string => now.toISOString().replace(/[:.]/g, '-').slice(0, 19);

/** Copies `rel` into the backup folder of `stamp` and drops the oldest folders; its path, or null when there is no file. */
export function backup(root: string, rel: string, stamp: string): string | null {
  const from = join(root, rel);
  if (!existsSync(from)) return null;
  const to = join(root, '.pedd', 'backups', stamp, rel);
  mkdirSync(dirname(to), { recursive: true });
  copyFileSync(from, to);
  const dir = join(root, '.pedd', 'backups');
  for (const old of readdirSync(dir).sort().slice(0, -KEEP)) rmSync(join(dir, old), { recursive: true, force: true });
  return `.pedd/backups/${stamp}/${rel}`;
}
