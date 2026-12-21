// The commands of `pedd`, with their arguments read. Each returns an exit code.
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { Loose as LooseItem, Spec } from '@openpedd/reader';
import { readSpec, readUseCases, sizeChange, viewData } from '@openpedd/reader';

type Loose = LooseItem[];

import { readFiles } from '@openpedd/reader/files';
import type { Cut } from './branch.js';
import { BranchError, cutChange, cutEdit, renameChange } from './branch.js';
import { checkBranch } from './branch-check.js';
import { ALL, CHECKS, LOCK, lockTests, readLock, readTests, runChecks, testFiles } from './check.js';
import { installClock } from './clock.js';
import { PeddError } from './errors.js';
import { Git, gitOut } from './git.js';
import type { Ask } from './init.js';
import { init, reportText } from './init.js';
import { install } from './install.js';
import { formatPieces, PIECES, piecesReport } from './pieces.js';
import { formatChange, formatSize } from './size.js';
import { changedPaths, filesAt, viewSources } from './sources.js';
import type { StepEvent } from './steps.js';
import { appendEvent, closeStep, person, readEvents, StepError, startStep } from './steps.js';
import { rolesByEmail, teamOf } from './team.js';
import { formatTime, humanTime } from './time.js';
import { VERSION } from './version.js';
import type { OpenAt } from './view.js';
import { buildViews, firstView, mermaidOf, openInBrowser, viewLocale, viewTarget, watchViews, writeViews } from './view.js';
import type { Workspace } from './workspace.js';
import { readWorkspace } from './workspace.js';

/** Where a command runs and where it writes: the package's one entry, `main(argv, io)`. */
export interface Io {
  /** The directory the command runs in. */
  cwd: string;
  /** A line of output. */
  out: (line: string) => void;
  /** A line of error. */
  err: (line: string) => void;
  /** Asks a person one question; without it, a command takes its proposals (pedd init). */
  ask?: Ask;
}

/** A command's arguments that are not what it takes: an unknown flag, or a flag without its value. */
export class UsageError extends PeddError {
  constructor(message: string) {
    super(message, 2);
  }
}

const red = (s: string) => `\x1b[31m${s}\x1b[0m`,
  yellow = (s: string) => `\x1b[33m${s}\x1b[0m`,
  green = (s: string) => `\x1b[32m${s}\x1b[0m`;

/** The commands the spec names (capabilities.md, CLI) that this version does not build, and why. */
export const NOT_BUILT: Record<string, string> = {
  doctor: 'needs the stack detection and the baseline gaps (modules/workspace)',
  update: 'needs the manifest pedd init writes (.pedd/manifest.json)',
  status: 'needs the requirements by status and the criteria with their tests (modules/trace)',
};

/** The commands the framework no longer has (DEC-49), and what does their work now. */
export const REMOVED: Record<string, string> = {
  index: 'no spec graph: pedd check and pedd view read the spec directly',
  trace: 'each criterion has a test named with its ID; pedd check finds the ones with none',
  impact: 'search the code and the spec for the IDs a change touches',
  sweep: 'specify asks its questions in its own session',
  records: 'the pull request is the record: its Spec section lists every spec edit',
  weigh: 'deltas and their weights are gone: each spec edit is listed in the pull request',
  overlap: 'one branch and one pull request per change; git shows conflicts',
  sync: 'merge the base into the change branch',
  land: 'merge pull requests in the order they are approved',
  adopt: 'start a running product with specify --map',
  launch: 'publish is optional; turn a flag on in its tool',
  judges: 'the judges are measured by their rounds, in the process metrics',
  workspace: 'one repository; several only when a part must be apart',
};

const HELP = `pedd ${VERSION}

  pedd check [--only ${CHECKS.join(',')}] [--against <ref>] [--root <dir>] [--json]
      The spec checks. --against: the commit the change is compared with (default HEAD): a loose item
      fails if the change adds or touches it; a document over budget is a warning; a criterion of a
      requirement being built or later fails with no test named with its ID; a test locked in
      tests.lock fails if it changed; a flow that needs a sequence and has none is a warning; each
      commit since --against, merges aside, is a warning without a typed title (type(area): what changed).
${ALL.map((c) => `        ${c.name.padEnd(13)}${c.summary}`).join('\n')}

  pedd lock [--root <dir>]
      At the end of build·tests: every test file that names a criterion, with its hash, in tests.lock.
      The session that writes the code cannot change them (DEC-50). Again after a deviation approved.

  pedd view [<kind> [<id>]] [--depth <n>] [--format mermaid] [--locale <code>] [--watch] [--no-open] [--root <dir>]
      Every view of the spec as a map, in .pedd/view/: stages, entities, states, activity, sequence,
      security, context, prd, glossary. <kind> <id> opens one view on that ID; --format mermaid
      prints it instead; --watch rebuilds it on each save. Names show by their Glossary label in --locale,
      the prose's language by default.

  pedd init [--yes] [--json] [--dry-run] [--allow-dirty] [--project <name>] [--language <code>]
            [--locales es,pt] [--root <dir>]
      Takes a folder to a project ready for specify or map (modules/workspace/init.md): an empty one
      gets the whole template, a running product only the spec's part, its own files kept. Writes only
      what is missing, the agents' block between its markers after a backup, and .pedd/manifest.json.
      --dry-run prints each file and its difference; --yes takes the proposals; --json prints the report.
      It installs the human clock too: the UserPromptSubmit hook in .claude/settings.json,
      .pedd/hooks/human.mjs and the union merge for .pedd/trace/events.jsonl.

  pedd branch change <slug> [--track full|fix|chore] [--urgent] [--on <change>]    (also: pedd branch request <slug>)
      A change's one branch, from the base, numbered DEV-nnn, holding only its changes/<DEV>/definition.md,
      pushed. Its stages and its tasks commit on it: a task is a commit, never a branch or a PR.
      --urgent: a fix from production, merged there and back into the base (ARCH-08).
      --on <change>: chained on a change not yet merged, from its branch; the PR targets that branch,
      names the chain, and is retargeted to the base when that one merges (DEC-55).
  pedd branch edit <change>            edit/{change}-{n}, from the change branch of an agreed request
  pedd branch rename <change> --track <track> [--key <issue key>]
      The rename at approval: feat/automations → feat/rec-412-automations.
  pedd branch check [--head <branch>] [--target <branch>] [--sha <commit>]
      The CI branch check: the head's name, its target and where it was cut from. The base into the next
      environment's branch is a promotion, and passes; so does release/<name> into production and
      into the base, and a fix into it (ARCH-08).

      <change> is DEV-nnn or the change branch's name. --no-push builds the branch without pushing.
      --remote <name> (default origin).

  pedd step start <stage> [--change DEV-nnn] [--prd <path in the spec>] [--flow F<n>] [--piece a,b]
      start_step: a step's clock, stamped by the tool, with the person's git user.email; prints the step's
      ID. Its piece kinds: --piece, else the flow's Piece: line, else every one the PRD names.
  pedd step deliver|pass|reject [<step>]
      deliver_step, and the judge's verdict. Without <step>: the person's open step. A rejected step opens again.

  pedd time [--change DEV-nnn | --prd <path in the spec>] [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--json]
      Hours of people, from the messages each person typed (never their words), by stage, person,
      piece kind and credit (workspace.yaml pieces). 15 minutes between messages, 2 for the last.

  pedd size [--against <ref>] [--json] [--root <dir>]
      The points of the product, from its use cases: each one by its steps and other paths (1 to 3), one
      more when it has a sequence. --against: only what the change adds, changes or removes since <ref>.

  pedd pieces [--window <n>] [--since YYYY-MM-DD] [--json]
      Which piece of the framework to keep, improve or remove (ARCH-27): stages and judges by their use
      and rounds over the last <n> changes (10), views by how often they are opened, insurance pieces by
      their drills, never by their use.
  pedd pieces drill <piece> caught|missed [--change DEV-nnn] [--note <what was planted>]
      Records a drill: a known defect planted on purpose, and whether the piece caught it.

  pedd install [--from <OpenPEDD checkout>] [--link] [--force] [--root <dir>]
      The skills and agents into .claude/skills and .claude/agents: from the OpenPEDD checkout this pedd
      runs from, or --from another. --link links them instead of copying, to try work not merged yet.
      A folder of the same name that is not OpenPEDD's is kept, unless --force. The permission rules,
      the read hook and the MCP are not installed yet.

  pedd version · pedd help

Not built yet: ${Object.keys(NOT_BUILT).join(', ')}. Run one for why.`;

type Options<S extends string, B extends string> = { [K in S]?: string } & { [K in B]?: boolean };

/** A command's `--flag value` (each of `strings`) and `--flag` (each of `booleans`) options, and the other arguments. */
function options<S extends string = never, B extends string = never>(
  args: string[],
  strings: readonly S[],
  booleans: readonly B[] = [],
): { opts: Options<S, B>; rest: string[] } {
  const spec = Object.fromEntries([...strings.map((k) => [k, { type: 'string' }]), ...booleans.map((k) => [k, { type: 'boolean' }])]);
  try {
    const { values, positionals } = parseArgs({ args, options: spec, strict: true, allowPositionals: true });
    return { opts: values as Options<S, B>, rest: positionals };
  } catch (e) {
    throw new UsageError(`${(e as Error).message}. pedd help lists the options.`);
  }
}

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
  // The base keeps the working tree's other sources: only the spec is compared.
  const base = viewData(readSpec(baseFiles, { root: ws.spec }), sources).loose;
  return { now, base, changed: changedPaths(root, against) };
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
  const tests = only.includes('criteria') ? readTests(root) : null;
  const locked = only.includes('locked') ? readLock(root) : null;
  const commits = only.includes('commits') ? commitsSince(root, against) : null;
  // What workspace.yaml `views` reads from the code is not missing in the spec (ENT-02).
  const security = ws.data.views?.security;
  const inCode = [
    ...(security?.permissions ? ['roles', 'permissions'] : []),
    ...(security?.policies || ws.data.views?.['data-model'] ? ['data'] : []),
  ];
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

/** `pedd lock`: the test files that name a criterion, with their hash, in tests.lock (DEC-50). */
function lockCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['root']);
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const model = readSpec(readFiles(root), { root: ws.spec });
  const { text, added, changed } = lockTests(model, testFiles(root), readLock(root));
  writeFileSync(join(root, LOCK), text);
  for (const p of added) out(green(`+ ${p}`));
  for (const p of changed) out(yellow(`~ ${p}: changed since it was locked; list it in the PR's Spec section`));
  out(`${LOCK}: ${text.split('\n').filter(Boolean).length} test file(s) locked${added.length || changed.length ? '' : ', nothing new'}`);
  return 0;
}

async function view(args: string[], { cwd, out, err }: Io): Promise<number> {
  const { opts, rest } = options(args, ['depth', 'format', 'locale', 'port', 'root'], ['watch', 'no-open']);
  const root = resolve(cwd, opts.root || '.');
  const target = viewTarget(rest, opts);
  const locale = viewLocale(root, opts.locale);
  if (opts.format === 'mermaid') {
    out(mermaidOf(buildViews(root), target, locale).trimEnd());
    return 0;
  }
  const summary = (data: ReturnType<typeof buildViews>) => {
    const n = data.loose.length;
    out(
      `${green('✓')} ${Object.values(data.views).filter((v) => !v.empty).length} of ${Object.keys(data.views).length} views, ${n ? yellow(`${n} loose`) : 'nothing loose'}`,
    );
  };
  if (opts.watch) {
    const w = await watchViews(root, {
      open: (target.kind ? target : null) as OpenAt,
      port: Number(opts.port) || 0,
      locale,
      onBuild: (data, e) => (e ? err(red(`✗ ${e.message}`)) : summary(data!)),
    });
    out(`Serving the views on ${w.url} · rebuilt on each save of the spec · ctrl-c to stop`);
    if (!opts['no-open']) openInBrowser(w.url);
    await new Promise<void>((done) =>
      process.once('SIGINT', () => {
        w.close();
        done();
      }),
    );
    return 0;
  }
  const data = buildViews(root);
  const open = target.kind ? target : { kind: firstView(data) };
  const page = writeViews(root, data, open as OpenAt, { locale });
  // ARCH-27: which view a person opens, never what it shows; the pieces report counts them.
  appendEvent(root, {
    at: new Date().toISOString(),
    kind: 'view',
    view: open.kind as string,
    target: target.id ?? null,
    actor: person(root),
    source: 'cli',
  });
  summary(data);
  out(`  ${page}${target.kind ? ` · opens on ${target.kind}${target.id ? ` ${target.id}` : ''}` : ` · opens on ${open.kind}`}`);
  if (!opts['no-open'] && !process.env.CI) openInBrowser(page);
  return 0;
}

function branch(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['track', 'on', 'key', 'head', 'target', 'sha', 'remote'], ['no-push', 'urgent']);
  const [sub, ...params] = rest;
  const git = new Git(cwd, opts.remote || 'origin');
  const root = git.run(['rev-parse', '--show-toplevel'])!;
  const ws = readWorkspace(root);
  const push = !opts['no-push'];
  const report = (r: Cut) => {
    out(r.branch);
    out(`  from ${r.from}${r.id ? ` · ${r.id}` : ''}${r.pushed === false ? ' · not pushed (--no-push)' : ` · pushed to ${git.remote}`}`);
    if (r.clashed?.length) out(`  numbering clashed with ${r.clashed.join(', ')} on another branch; took the next`);
    if (r.on) out(`  chained: its PR targets ${r.from} and says "Chain: ${r.on} → ${r.id}", merged after ${r.on}`);
    return 0;
  };
  switch (sub) {
    case 'change':
    case 'request':
      return report(cutChange(git, ws, { slug: params.join(' '), track: opts.track, urgent: Boolean(opts.urgent), on: opts.on, push }));
    case 'design':
    case 'architecture':
    case 'impl':
    case 'implementation':
      throw new BranchError(`a change has one branch (DEC-48): ${sub} commits on the change branch itself, through its one PR`);
    case 'task':
      throw new BranchError('a task has no branch of its own: it is one commit on the change branch (ARCH-06)');
    case 'edit':
      return report(cutEdit(git, ws, { change: need(params[0], 'pedd branch edit <change>'), push }));
    case 'rename': {
      const r = renameChange(git, ws, {
        change: need(params[0], 'pedd branch rename <change> --track <track>'),
        track: opts.track ?? '',
        key: opts.key,
        push,
      });
      if (!r.renamed) {
        out(`${r.branch}: already named so`);
        return 0;
      }
      out(r.branch);
      out(`  renamed from ${r.from}${r.pushed === false ? ' · not pushed (--no-push)' : ` · ${r.from} deleted on ${git.remote}`}`);
      return 0;
    }
    case 'check': {
      git.run(['fetch', '--prune', git.remote], { allowFail: true });
      const head = opts.head || process.env.GITHUB_HEAD_REF || git.currentBranch();
      const target = opts.target || process.env.GITHUB_BASE_REF || ws.branches.base;
      const r = checkBranch(git, ws, { head, target, commit: opts.sha || 'HEAD' });
      for (const w of r.warnings) out(yellow(`! ${w}`));
      if (r.ok) {
        out(
          green(
            `✓ ${head} → ${target}: ${r.kind === 'promotion' ? 'a promotion to the next environment' : r.kind === 'release' ? 'a release' : `a ${r.kind} branch, cut from the right branch`}`,
          ),
        );
        return 0;
      }
      for (const p of r.problems) out(red(`✗ ${p}`));
      if (r.fix) out(`  fix: ${r.fix}`);
      return 1;
    }
    case undefined:
      throw new BranchError('pedd branch change|edit|rename|check … (pedd help)');
    default:
      throw new BranchError(
        `pedd branch ${sub}: cutting a branch from a tracker issue needs the tracker adapter (ARCH-15), not built yet. Name the kind: pedd branch change|edit …`,
      );
  }
}

/** The project's root: --root, else the git top level of cwd, else cwd. */
function projectRoot(cwd: string, opts: { root?: string }): string {
  if (opts.root) return resolve(cwd, opts.root);
  return gitOut(cwd, ['rev-parse', '--show-toplevel'])?.trim() || cwd;
}

function stepCmd(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['change', 'prd', 'flow', 'piece', 'as', 'root'], ['json']);
  const [sub, arg] = rest as (string | undefined)[];
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  let e: StepEvent;
  if (sub === 'start') {
    e = startStep(root, {
      stage: arg ?? '',
      change: opts.change || null,
      prd: opts.prd || null,
      flow: opts.flow || null,
      pieces: opts.piece
        ? String(opts.piece)
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean)
        : null,
      spec: ws.spec,
      as: opts.as || null,
    });
  } else if (sub === 'deliver' || sub === 'pass' || sub === 'reject') {
    e = closeStep(root, { to: ({ deliver: 'delivered', pass: 'passed', reject: 'rejected' } as const)[sub], step: arg || null, as: opts.as || null });
  } else throw new StepError('pedd step start|deliver|pass|reject … (pedd help)');
  if (opts.json) {
    out(JSON.stringify(e));
    return 0;
  }
  out(e.id);
  out(
    `  ${e.to} · ${e.stage}${e.prd ? ` · ${e.prd}${e.flow ? ` ${e.flow}` : ''}` : ''}${e.pieces.length ? ` · ${e.pieces.join(', ')}` : ''} · ${e.actor} · ${e.at}`,
  );
  return 0;
}

function timeCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['change', 'prd', 'since', 'until', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const catalog: Record<string, unknown> = ws.data.pieces && typeof ws.data.pieces === 'object' ? ws.data.pieces : {};
  const roles = rolesByEmail(teamOf(ws.data.team));
  const r = humanTime(readEvents(root), {
    change: opts.change || null,
    prd: opts.prd || null,
    since: opts.since || null,
    until: opts.until || null,
    catalog,
    roles,
  });
  out(opts.json ? JSON.stringify(r, null, 2) : formatTime(r));
  return 0;
}

/** `pedd size`: the points of the product, or of what differs from --against (DEC-59). */
function sizeCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts } = options(args, ['against', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const now = readUseCases(readSpec(readFiles(root), { root: ws.spec }));
  if (!opts.against) {
    out(opts.json ? JSON.stringify(now, null, 2) : formatSize(now));
    return 0;
  }
  const files = filesAt(root, opts.against, [ws.spec]);
  if (!files) {
    err(red(`✗ ${opts.against} is not a commit of this repository`));
    return 2;
  }
  const r = sizeChange(readUseCases(readSpec(files, { root: ws.spec })), now);
  out(opts.json ? JSON.stringify(r, null, 2) : formatChange(r, opts.against));
  return 0;
}

/** `pedd pieces`: which piece to keep, improve or remove; `pedd pieces drill <piece> caught|missed` records a drill (ARCH-27). */
function piecesCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts, rest } = options(args, ['window', 'since', 'change', 'note', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  if (rest[0] === 'drill') {
    const [, piece, result] = rest;
    if (!PIECES.some((p) => p.id === piece) || !['caught', 'missed'].includes(result)) {
      err(
        red(
          `usage: pedd pieces drill <piece> caught|missed [--change DEV-nnn] [--note <what was planted>]. Pieces: ${PIECES.map((p) => p.id).join(', ')}`,
        ),
      );
      return 2;
    }
    appendEvent(root, {
      at: new Date().toISOString(),
      kind: 'drill',
      piece,
      result,
      change: opts.change || null,
      note: opts.note || null,
      actor: person(root),
      source: 'cli',
    });
    out(`${result === 'caught' ? green('✓') : yellow('!')} drill on ${piece}: ${result}`);
    return 0;
  }
  const r = piecesReport(readEvents(root), { window: Number(opts.window) || 10, since: opts.since || null });
  out(opts.json ? JSON.stringify(r, null, 2) : formatPieces(r));
  return 0;
}

function need(v: string | undefined, usage: string): string {
  if (!v) throw new BranchError(`usage: ${usage}`);
  return v;
}

function installCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['from', 'root'], ['link', 'force']);
  const r = install({ root: resolve(cwd, opts.root || '.'), from: opts.from, link: opts.link, force: opts.force });
  for (const it of r.items) out(`${it.result.startsWith('kept') ? yellow('!') : green('✓')} ${it.kind} ${it.name}: ${it.result}`);
  const n = (k: string) => r.items.filter((i) => i.kind === k && !i.result.startsWith('kept')).length;
  out(
    `\n${n('skill')} skills and ${n('agent')} agents in ${resolve(r.root, '.claude')}, from ${r.source}${r.link ? " (linked: they follow that checkout's branch)" : ''}.`,
  );
  out(yellow('Not run: the permission rules, the read hook and the MCP are not installed yet.'));
  return r.items.some((i) => i.result.startsWith('kept')) ? 1 : 0;
}

async function initCmd(args: string[], io: Io): Promise<number> {
  const { opts } = options(args, ['project', 'language', 'locales', 'root'], ['yes', 'json', 'dry-run', 'allow-dirty']);
  const now = new Date();
  const report = await init(
    {
      root: resolve(io.cwd, opts.root || '.'),
      now,
      yes: opts.yes || opts.json,
      dryRun: opts['dry-run'],
      allowDirty: opts['allow-dirty'],
      project: opts.project,
      language: opts.language,
      locales: opts.locales
        ? String(opts.locales)
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean)
        : undefined,
    },
    io.ask ?? null,
  );
  // The human clock (modules/workspace, the human clock): in every project, on OpenPEDD already too.
  const clock = installClock(resolve(io.cwd, opts.root || '.'), { dryRun: Boolean(opts['dry-run']), now });
  if (opts.json) {
    io.out(JSON.stringify({ ...report, clock }, null, 2));
    return 0;
  }
  for (const line of reportText(report)) io.out(line);
  io.out(`\nThe human clock${opts['dry-run'] ? ' (dry run: nothing written)' : ''}:`);
  for (const d of clock)
    io.out(
      `  ${d.what === 'already there' ? green('✓') : yellow(opts['dry-run'] ? '~' : '+')} ${d.path}: ${d.what}${d.backup ? ` · backup in ${d.backup}` : ''}`,
    );
  io.out('  Each message a person types appends its time, never its words, to .pedd/trace/events.jsonl. Commit these files.');
  return 0;
}

export async function main(argv: string[], io: Io): Promise<number> {
  const [command, ...args] = argv;
  try {
    switch (command) {
      case 'check':
        return await check(args, io);
      case 'branch':
        return branch(args, io);
      case 'view':
        return await view(args, io);
      case 'lock':
        return lockCmd(args, io);
      case 'step':
        return stepCmd(args, io);
      case 'time':
        return timeCmd(args, io);
      case 'size':
        return sizeCmd(args, io);
      case 'pieces':
        return piecesCmd(args, io);
      case 'install':
        return installCmd(args, io);
      case 'init':
        return await initCmd(args, io);
      case 'version':
      case '--version':
        io.out(VERSION);
        return 0;
      case undefined:
      case 'help':
      case '--help':
        io.out(HELP);
        return 0;
      default:
        if (REMOVED[command]) {
          io.err(`pedd ${command} is gone (DEC-49): ${REMOVED[command]}.`);
          return 2;
        }
        if (NOT_BUILT[command]) {
          io.err(`pedd ${command} is not built yet: ${NOT_BUILT[command]}.`);
          return 3;
        }
        io.err(`pedd: unknown command "${command}". pedd help lists them.`);
        return 2;
    }
  } catch (e) {
    if (!(e instanceof PeddError)) throw e;
    io.err(red(`✗ ${e.message}`));
    return e.code;
  }
}
