// pedd install: the framework's skills and agents into the project's .claude/, where Claude Code
// reads them (ARCH-04). From the OpenPEDD checkout this CLI runs from, or --from another one. Copies
// by default; --link links each instead, to try work not merged yet (the link follows that checkout's
// branch). A folder of the same name that is not OpenPEDD's is kept, unless --force.
import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmSync, symlinkSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export class InstallError extends Error {}

const OURS = /<!-- Source: OpenPEDD/;
const HERE = dirname(fileURLToPath(import.meta.url));

/** The OpenPEDD checkout with skills/ and agents/: --from, then the one this CLI belongs to. */
export function sourceOf(from) {
  const candidates = from ? [resolve(from)] : [resolve(HERE, '../../..'), resolve(HERE, '..')];
  const found = candidates.find((d) => existsSync(join(d, 'skills')) && existsSync(join(d, 'agents')));
  if (!found) throw new InstallError(from ? `${from} has no skills/ and agents/: pass the OpenPEDD checkout` : 'this pedd carries no skills: pass --from <an OpenPEDD checkout>');
  return found;
}

const isOurs = (path) => {
  try {
    if (lstatSync(path).isSymbolicLink()) return true;
    const file = lstatSync(path).isDirectory() ? join(path, 'SKILL.md') : path;
    return existsSync(file) && OURS.test(readFileSync(file, 'utf8'));
  } catch { return false; }
};

/** Installs every skill and agent of the source into <root>/.claude. Returns what it did, per item. */
export function install({ root, from, link = false, force = false }) {
  const source = sourceOf(from);
  const items = [
    ...readdirSync(join(source, 'skills')).filter((n) => existsSync(join(source, 'skills', n, 'SKILL.md'))).map((n) => ({ kind: 'skill', name: n, from: join(source, 'skills', n), to: join(root, '.claude', 'skills', n) })),
    ...readdirSync(join(source, 'agents')).filter((n) => n.endsWith('.md')).map((n) => ({ kind: 'agent', name: n.replace(/\.md$/, ''), from: join(source, 'agents', n), to: join(root, '.claude', 'agents', n) })),
  ];
  const done = [];
  for (const it of items) {
    let exists = false;
    try { lstatSync(it.to); exists = true; } catch {}
    if (exists && !force && !isOurs(it.to)) { done.push({ ...it, result: 'kept: not OpenPEDD\'s (--force replaces it)' }); continue; }
    if (exists) rmSync(it.to, { recursive: true, force: true });
    mkdirSync(dirname(it.to), { recursive: true });
    if (link) symlinkSync(it.from, it.to);
    // A skill's tests and their fixtures stay in the framework.
    else cpSync(it.from, it.to, { recursive: true, filter: (src) => !/[\\/]test([\\/]|$)/.test(src.slice(it.from.length)) });
    done.push({ ...it, result: exists ? (link ? 'relinked' : 'replaced') : (link ? 'linked' : 'copied') });
  }
  return { source, root, link, items: done };
}
