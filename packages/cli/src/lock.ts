// The tests that name a criterion, locked with their hash at the end of build·tests (DEC-50).
import { createHash } from 'node:crypto';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import type { Spec } from '@openpedd/reader';

/** One line of tests.lock, and the hash of its file now. */
export interface LockedTest {
  path: string;
  hash: string;
  now: string | null;
}

/** Every test file under `root`, with its text, skipping what is installed or built. */
export function testFiles(root: string, dir = '', out: { path: string; text: string }[] = []): { path: string; text: string }[] {
  for (const name of readdirSync(join(root, dir))) {
    if (['.git', 'node_modules', '.pedd', 'dist', 'build', 'coverage'].includes(name)) continue;
    const rel = dir ? `${dir}/${name}` : name;
    if (statSync(join(root, rel)).isDirectory()) testFiles(root, rel, out);
    else if (isTestFile(rel) && /\.([cm]?[jt]sx?|py|go)$/.test(name)) out.push({ path: rel, text: readFileSync(join(root, rel), 'utf8') });
  }
  return out;
}

/** The text of every test file under `root`. */
export const readTests = (root: string): string[] => testFiles(root).map((t) => t.text);

/** Where the tests written red at the start of build are locked (DEC-50). */
export const LOCK = 'tests.lock';

/** A test file's hash: sha256 of its text, line endings made \n so a checkout on Windows matches. */
export const hashOf = (text: string): string => createHash('sha256').update(text.replace(/\r\n/g, '\n')).digest('hex');

/** tests.lock's lines, `<sha256>  <path>`, each with the hash of its file now. */
export function readLock(root: string): LockedTest[] | null {
  const path = join(root, LOCK);
  if (!existsSync(path)) return null;
  const out: LockedTest[] = [];
  for (const line of readFileSync(path, 'utf8').split(/\r?\n/)) {
    const m = line.match(/^([0-9a-f]{64})\s+(\S.*)$/);
    if (!m) continue;
    const file = join(root, m[2]);
    out.push({ path: m[2], hash: m[1], now: existsSync(file) ? hashOf(readFileSync(file, 'utf8')) : null });
  }
  return out;
}

/** The criterion IDs of a spec: `FR-JOB-01.AC1`. */
export const criterionIds = (model: Spec): string[] =>
  model.requirements.flatMap((r) => r.criteria.map((c) => (c.includes('.') ? c : `${r.id}.${c}`)));

/**
 * `pedd lock`: tests.lock's new text, with every test file that names a criterion, plus the files
 * already locked that are still there; and which files are new or changed since the last lock.
 */
export function lockTests(
  model: Spec,
  files: { path: string; text: string }[],
  old: LockedTest[] | null,
): { text: string; added: string[]; changed: string[] } {
  const ids = criterionIds(model);
  const was = new Map((old || []).map((l) => [l.path, l.hash]));
  const lines = new Map<string, string>();
  for (const f of files) if (was.has(f.path) || ids.some((id) => f.text.includes(id))) lines.set(f.path, hashOf(f.text));
  const added = [...lines.keys()].filter((p) => !was.has(p));
  const changed = [...lines.keys()].filter((p) => was.has(p) && was.get(p) !== lines.get(p));
  const text = [...lines]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([p, h]) => `${h}  ${p}`)
    .join('\n');
  return { text: text ? `${text}\n` : '', added, changed };
}

/** A test file of the code, by its name. */
export const isTestFile = (path: string): boolean =>
  /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]*\.py$|_test\.(py|go)$/.test(path) &&
  !/(^|\/)node_modules\//.test(path);
