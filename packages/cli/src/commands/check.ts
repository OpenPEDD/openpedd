// `pedd check`: the spec checks, run by `runChecks` (checks/), and their report.
import { resolve } from 'node:path';
import type { Loose as LooseItem, Spec } from '@openpedd/reader';
import { localesOf, readSpec, viewData } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { affectedBy } from '../affected.js';
import { ALL, CHECKS, readLock, readTests, runChecks } from '../checks/index.js';
import { Git, gitOut } from '../lib/git.js';
import type { Workspace, WorkspaceData } from '../lib/workspace.js';
import { parseYaml, readWorkspace } from '../lib/workspace.js';
import { changedPaths, filesAt, heldInCode, schemaSources, viewSources } from '../sources.js';
import type { Command, Io } from './command.js';
import { green, options, red, yellow } from './command.js';

type Loose = LooseItem[];

/** The loose items of the working tree and of the base, and what changed between them (F3). */
function looseState(
  root: string,
  ws: Workspace,
  files: Map<string, string>,
  model: Spec,
  against: string,
): { now: Loose; base: Loose | null; changed: ReturnType<typeof changedPaths> | null } {
  const sources = viewSources(root, ws, files);
  const now = viewData(model, sources).loose;
  const baseFiles = filesAt(root, against, [ws.spec]);
  if (!baseFiles) return { now, base: null, changed: null };
  // The base keeps the working tree's other sources: only the spec is compared, and the tables, when the base
  // names them too. A product that starts naming them is told of every table, and none of them fails.
  const changed = changedPaths(root, against);
  const schema = ws.data.views?.['data-model'];
  const then = (parseYaml(gitOut(root, ['show', `${against}:./workspace.yaml`]) ?? '') as WorkspaceData).views?.['data-model'];
  let baseSources = sources;
  if (then?.path) {
    const files = new Map(sources.files as Map<string, string>);
    for (const p of schemaSources(root, schema).keys()) files.delete(p);
    for (const [p, text] of schemaSources(root, then, against)) files.set(p, text);
    baseSources = { ...sources, files, workspace: { ...ws.data, views: { ...ws.data.views, 'data-model': then } } };
  }
  // A migration changes the schema's file each time: only what it adds fails, never what was already there.
  if (schema?.path) changed?.delete(String(schema.path).replace(/^\.\//, ''));
  const base = viewData(readSpec(baseFiles, { root: ws.spec }), baseSources).loose;
  return { now, base, changed };
}

/** The commits on HEAD that `against` lacks, merges aside, each with its title; none when against is HEAD. */
function commitsSince(root: string, against: string): { sha: string; title: string }[] {
  if (against === 'HEAD') return [];
  const log = gitOut(root, ['log', '--no-merges', '--format=%h%x09%s', `${against}..HEAD`]) ?? '';
  return log
    .split('\n')
    .filter(Boolean)
    .map((l) => {
      const [sha, ...t] = l.split('\t');
      return { sha, title: t.join('\t') };
    });
}

async function check(args: string[], { cwd, out, err }: Io): Promise<number> {
  const { opts } = options(args, ['only', 'against', 'root'], ['json']);
  const root = resolve(cwd, opts.root || '.');
  const against = opts.against || 'HEAD';
  if (opts.against && !new Git(root).sha(against)) {
    err(red(`✗ ${against} is not a commit of this repository`));
    return 2;
  }
  const ws = readWorkspace(root);
  const files = readFiles(root);
  const model = readSpec(files, { root: ws.spec });
  const before = (path: string): string | null => gitOut(root, ['show', `${against}:${path}`]);
  const only = opts.only ? opts.only.split(',') : CHECKS;
  const loose = only.includes('loose') ? looseState(root, ws, files, model, against) : null;
  const tests = only.includes('criteria') || only.includes('complete') ? readTests(root) : null;
  const locked = only.includes('locked') ? readLock(root) : null;
  const commits = only.includes('commits') ? commitsSince(root, against) : null;
  // What workspace.yaml `views` reads from the code is not missing in the spec (ENT-02).
  const inCode = heldInCode(root, ws);
  const results = runChecks(model, {
    root,
    spec: ws.spec,
    budgets: ws.budgets,
    before,
    only,
    loose,
    tests,
    locked,
    team: ws.data.team,
    commits,
    affected: opts.against && only.includes('coverage') ? affectedBy(root, ws, against, model) : null,
    locales: localesOf(ws.data),
    inCode,
  });
  if (opts.json) {
    out(JSON.stringify({ against, checks: results }, null, 2));
    return results.some((r) => r.failures.length) ? 1 : 0;
  }
  let failed = 0;
  for (const r of results) {
    const where = (f: { path: string; line?: number | null }) => `${f.path}${f.line ? `:${f.line}` : ''}`;
    for (const f of r.failures) out(red(`✗ ${r.name} · ${where(f)}: ${f.message}`));
    for (const w of r.warnings) out(yellow(`! ${r.name} · ${where(w)}: ${w.message}`));
    out(r.failures.length ? red(`✗ ${r.name}: ${r.failures.length} problem(s)`) : green(`✓ ${r.name}`));
    failed += r.failures.length;
  }
  return failed ? 1 : 0;
}

export const checkCommand: Command = {
  name: 'check',
  usage: `  pedd check [--only ${CHECKS.join(',')}] [--against <ref>] [--root <dir>] [--json]
      The spec checks. --against: the commit the change is compared with (default HEAD): a loose item
      fails if the change adds or touches it; a document over budget is a warning; a criterion of a
      requirement being built or later fails with no test named with its ID; a test locked in
      tests.lock fails if it changed; a flow that needs a sequence and has none is a warning; each
      commit since --against, merges aside, is a warning without a typed title (type(area): what changed).
${ALL.map((c) => `        ${c.name.padEnd(13)}${c.summary}`).join('\n')}`,
  run: check,
};
