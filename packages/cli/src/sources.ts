// What `pedd view` and `pedd check` hand the reader beyond the spec (ARCH-22): the workspace, the files
// `views.security` and `views.data-model` name, the stack, the workspace graph, the code index, the trace, and every change
// branch's `changes/`. Each one missing leaves its view empty; nothing here fails for lack of it.
import { execFileSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import type { SchemaSource, ViewSources } from '@openpedd/reader';
import { schemaFiles, schemaFolders } from '@openpedd/reader';

export type { ViewSources };

import { gitOut } from './lib/git.js';
import type { Workspace } from './lib/workspace.js';

/** What `viewData` takes beyond the model. */
/** A change branch's `changes/` that differ from the working tree's. */
export type BranchChanges = { name: string; files: Map<string, string>; changes: string[] };

const rel = (root: string, p: string): string => relative(root, p).split(sep).join('/');
const readJson = (p: string): any => {
  try {
    return JSON.parse(readFileSync(p, 'utf8'));
  } catch {
    return null;
  }
};

/** Every file under a folder whose name matches, as path (from `root`) → text. */
function walk(root: string, dir: string, match: RegExp, out: Map<string, string> = new Map()): Map<string, string> {
  if (!existsSync(dir)) return out;
  for (const name of readdirSync(dir).sort()) {
    if (name === 'node_modules' || name === '.git') continue;
    const full = join(dir, name);
    if (statSync(full).isDirectory()) walk(root, full, match, out);
    else if (match.test(name)) out.set(rel(root, full), readFileSync(full, 'utf8'));
  }
  return out;
}

/**
 * The text of every file under some folders at a commit, as path (from `root`) → text, read in one
 * `git cat-file --batch`. Null when the commit cannot be read.
 */
export function filesAt(root: string, ref: string, dirs: string[], match = /\.(md|jsonl|ya?ml)$/): Map<string, string> | null {
  const prefix = (gitOut(root, ['rev-parse', '--show-prefix']) ?? '').trim();
  if (gitOut(root, ['rev-parse', '--verify', '--quiet', `${ref}^{commit}`]) === null) return null;
  const listed = gitOut(root, ['ls-tree', '-r', '--name-only', '--full-tree', ref, '--', ...dirs.map((d) => `${prefix}${d}`)]);
  if (listed === null) return null;
  const paths = listed.split('\n').filter((p) => p && match.test(p));
  const out = new Map<string, string>();
  if (!paths.length) return out;
  const buf = execFileSync('git', ['cat-file', '--batch'], {
    cwd: root,
    input: paths.map((p) => `${ref}:${p}`).join('\n') + '\n',
    maxBuffer: 256 * 1024 * 1024,
  });
  let at = 0;
  for (const p of paths) {
    const nl = buf.indexOf(10, at);
    const header = buf.subarray(at, nl).toString();
    const size = Number(header.split(' ')[2]);
    if (/ missing$/.test(header) || Number.isNaN(size)) {
      at = nl + 1;
      continue;
    }
    out.set(p.slice(prefix.length), buf.subarray(nl + 1, nl + 1 + size).toString('utf8'));
    at = nl + 1 + size + 1;
  }
  return out;
}

/** What an ORM keeps, and the SQL beside it. */
const SCHEMA_FILE = /\.(json|sql|prisma)$/i;

/** The files of the tables' schema `views.data-model` names (DEC-71), as path → text; at a commit, or in the working tree. */
export function schemaSources(root: string, source: SchemaSource | null | undefined, ref?: string): Map<string, string> {
  if (!source?.path) return new Map();
  let all = new Map<string, string>();
  if (ref) all = filesAt(root, ref, schemaFolders(source), SCHEMA_FILE) ?? all;
  else
    for (const d of schemaFolders(source)) {
      const p = join(root, d);
      if (existsSync(p) && statSync(p).isDirectory()) walk(root, p, SCHEMA_FILE, all);
      else if (existsSync(p)) all.set(d, readFileSync(p, 'utf8'));
    }
  return new Map(schemaFiles(source, all.keys()).map((p) => [p, all.get(p)!]));
}

/** What a comparison reads of the code: what git keeps, but tests, copies and what was generated (DEC-76). */
const CODE = /\.(m?[jt]sx?|py|rb|go|php|sql|vue|svelte)$|(^|\/)(\.env[\w.-]*example|design-sweep\.json|turbo\.json)$/;
const NO_CODE = /(^|\/)(node_modules|dist|build|vendor|migrations|test|tests|__tests__|fixtures|e2e|\.claude)\/|\.(test|spec|stories|d)\.\w+$/;
export function codeFiles(root: string): Map<string, string> {
  const listed = gitOut(root, ['ls-files', '--cached', '--others', '--exclude-standard']) ?? '';
  const out = new Map<string, string>();
  for (const p of listed.split('\n'))
    if (p && CODE.test(p) && !NO_CODE.test(p) && existsSync(join(root, p))) out.set(p, readFileSync(join(root, p), 'utf8'));
  return out;
}

/** The items the code holds, as `views` of workspace.yaml says: not written in the spec is not missing (ENT-02). */
export function heldInCode(root: string, ws: Workspace): string[] {
  const security = ws.data.views?.security;
  return [
    ...(security?.permissions ? ['roles', 'permissions'] : []),
    ...(security?.policies || schemaSources(root, ws.data.views?.['data-model']).size ? ['data'] : []),
  ];
}

/** The changes of each remote branch that differ from the working tree's: [{ name, files, changes }]. */
function branchesOf(root: string, spec: string, here: Map<string, string>): BranchChanges[] {
  const refs = (gitOut(root, ['for-each-ref', '--format=%(refname:short)', 'refs/remotes/']) ?? '')
    .split('\n')
    .filter((r) => r && !/\/HEAD$/.test(r) && r.includes('/'));
  const out: BranchChanges[] = [];
  for (const ref of refs.sort()) {
    const files = filesAt(root, ref, [`${spec}/changes/`]);
    if (!files) continue;
    const byChange = new Map<string, Map<string, string>>();
    for (const [p, text] of files) {
      const id = p.match(/\/changes\/((?:DEV|CHG)-\d+)\//)?.[1];
      if (!id || p.includes('/changes/archive/')) continue;
      (byChange.get(id) ?? byChange.set(id, new Map()).get(id)!).set(p, text);
    }
    const mine = new Map<string, string>();
    for (const [id, fs] of byChange) {
      const same =
        [...fs].every(([p, t]) => here.get(p) === t) && [...here.keys()].filter((p) => p.includes(`/changes/${id}/`)).every((p) => fs.has(p));
      if (!same) for (const [p, t] of fs) mine.set(p, t);
    }
    if (mine.size)
      out.push({
        name: ref.replace(/^[^/]+\//, ''),
        files: mine,
        changes: [...new Set([...mine.keys()].map((p) => p.match(/\/changes\/((?:DEV|CHG)-\d+)\//)![1]))],
      });
  }
  return out;
}

/**
 * The sources of the views for a working tree.
 *
 * @param files  the working tree's files, as readFiles gives them.
 * @param opts.branches  false to skip reading the change branches (the base of `pedd check`).
 */
export function viewSources(root: string, ws: Workspace, files: Map<string, string>, { branches = true }: { branches?: boolean } = {}): ViewSources {
  const data = ws.data || {};
  const wsText = existsSync(join(root, 'workspace.yaml')) ? readFileSync(join(root, 'workspace.yaml'), 'utf8') : '';
  const workspaceLines: Record<string, number> = {};
  for (const c of Array.isArray(data.components) ? data.components : []) {
    const i = wsText.split('\n').findIndex((l) => l.includes(`path: ${c?.path}`));
    if (c?.path && i >= 0) workspaceLines[c.path] = i + 1;
  }
  const named = new Map<string, string>();
  const sec = data.views?.security || {};
  if (sec.permissions?.path) {
    const p = join(root, sec.permissions.path);
    if (sec.permissions.format === 'script') {
      try {
        named.set(sec.permissions.path, execFileSync(p, { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 20000 }));
      } catch {
        /* the view shows the table from the spec, or empty */
      }
    } else if (existsSync(p)) named.set(sec.permissions.path, readFileSync(p, 'utf8'));
  }
  if (sec.policies?.path) {
    const p = join(root, sec.policies.path);
    if (existsSync(p) && statSync(p).isDirectory()) for (const [k, v] of walk(root, p, /\.sql$/i)) named.set(k, v);
    else if (existsSync(p)) named.set(sec.policies.path, readFileSync(p, 'utf8'));
  }
  for (const [k, v] of schemaSources(root, data.views?.['data-model'])) named.set(k, v);
  const packages: Record<string, { name: string | null; dependencies: string[] }> = {};
  for (const c of Array.isArray(data.components) ? data.components : []) {
    const pkg = c?.path && readJson(join(root, c.path, 'package.json'));
    if (pkg)
      packages[c.path] = {
        name: pkg.name ?? null,
        dependencies: Object.keys({ ...pkg.dependencies, ...pkg.devDependencies, ...pkg.peerDependencies }).sort(),
      };
  }
  const commit = (gitOut(root, ['rev-parse', '--short', 'HEAD']) ?? '').trim() || null;
  return {
    product: data.project ?? null,
    commit,
    workspace: data,
    workspaceLines,
    files: named,
    stack: readJson(join(root, '.pedd/stack.json')),
    // The reader types a package's name as absent rather than null; null reads the same there.
    packages: packages as ViewSources['packages'],
    branches: branches ? branchesOf(root, ws.spec, files) : [],
  };
}

/** Paths changed against a commit, tracked or not, from `root`; null without git. */
export function changedPaths(root: string, ref: string): Set<string> | null {
  const diff = gitOut(root, ['diff', '--name-only', '--relative', ref]);
  if (diff === null) return null;
  const untracked = gitOut(root, ['ls-files', '--others', '--exclude-standard']) ?? '';
  return new Set([...diff.split('\n'), ...untracked.split('\n')].filter(Boolean));
}
