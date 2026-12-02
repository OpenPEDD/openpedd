// The commands of `pedd`, with their arguments read. Each returns an exit code.
import { execFileSync } from 'node:child_process';
import { resolve } from 'node:path';
import { isAsked, pendingFor, readSpec, viewData, weighChange } from '@openpedd/reader';
import type { Loose as LooseItem, Spec } from '@openpedd/reader';
type Loose = LooseItem[];
import { readFiles } from '@openpedd/reader/files';
import { BranchError, cutChange, cutChild, cutEdit, renameChange } from './branch.js';
import { checkBranch } from './branch-check.js';
import { CHECKS, runChecks } from './check.js';
import { Git } from './git.js';
import { changedPaths, filesAt, viewSources } from './sources.js';
import { RecordsError, records } from './records.js';
import { SweepError, answer as sweepAnswer, sweep as runSweep } from './sweep.js';
import { ViewError, buildViews, firstView, mermaidOf, openInBrowser, viewLocale, viewTarget, watchViews, writeViews } from './view.js';
import type { OpenAt } from './view.js';
import type { Cut } from './branch.js';
import { InitError, init, reportText } from './init.js';
import { InstallError, install } from './install.js';
import type { Ask } from './init.js';
import { readWorkspace } from './workspace.js';
import { ClockError, installClock } from './clock.js';
import { StepError, closeStep, readEvents, startStep } from './steps.js';
import { formatTime, humanTime } from './time.js';
import { rolesByEmail, teamOf } from './team.js';
import { VERSION } from './version.js';
import type { Workspace } from './workspace.js';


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

/**
 * Options read from `--flag value` (a string) and `--flag` (true). `any` because each command reads its
 * own flags as one or the other, and the flags a person types are not known ahead.
 */
type Options = { [flag: string]: any };

const red = (s: string) => `\x1b[31m${s}\x1b[0m`, yellow = (s: string) => `\x1b[33m${s}\x1b[0m`, green = (s: string) => `\x1b[32m${s}\x1b[0m`;

/** The commands the spec names (capabilities.md, CLI) that this version does not build, and why. */
export const NOT_BUILT: Record<string, string> = {
  doctor: 'needs the stack detection and the baseline gaps (modules/workspace)',
  update: 'needs the manifest pedd init writes (.pedd/manifest.json)',
  index: 'the spec graph and the code index (ARCH-05, ARCH-19) are specified, not built',
  status: 'needs the spec graph of pedd index (modules/trace)',
  trace: 'needs the trace links (modules/trace)',
  impact: 'needs the spec graph and the code index',
  overlap: 'needs each change\'s footprint from the index (ARCH-17)',
  sync: 'needs pedd overlap (ARCH-17)',
  land: 'needs pedd overlap and the queue (ARCH-17)',
  adopt: 'needs pedd doctor and the baseline gaps',
  launch: 'needs the release adapters (ARCH-08)',
  judges: 'pedd judges bench needs the judges and past changes with known findings (ARCH-04)',
  workspace: 'pedd workspace split needs the split layout tooling (ARCH-03)',
};

const HELP = `pedd ${VERSION}

  pedd check [--only ${CHECKS.join(',')}] [--against <ref>] [--root <dir>] [--json]
      The spec checks. --against: the commit the change is compared with (default HEAD): a document
      over budget fails if it grew, a loose item if the change adds or touches it.

  pedd view [<kind> [<id>]] [--depth <n>] [--format mermaid] [--locale <code>] [--watch] [--no-open] [--root <dir>]
      Every view of the spec as a map, in .pedd/view/: stages, decisions, entities, states, security,
      context, code, business, org, activity, prd, use-cases, glossary, trace, changes. <kind> <id> opens one view on that ID; --format mermaid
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

  pedd branch change <slug> [--track full|story|fix|chore|hotfix]    (also: pedd branch request <slug>)
      A change's branch, from the base (a hotfix: from production), numbered CHG-nnn, holding only
      its changes/<CHG>/definition.md, pushed.
  pedd branch design <change>          design/{slug}, from the change branch
  pedd branch architecture <change>    arch/{slug}, from the change branch
  pedd branch implementation <change>  impl/{slug}, from the change branch; returned as it is when it exists.
      Every task is one commit on it, never a branch or a PR of its own (also: pedd branch impl)
  pedd branch edit <change>            edit/{change}-{n}, from the change branch of an agreed request
  pedd branch rename <change> --track <track> [--key <issue key>]
      The rename at spec-approval: feat/automations → feat/rec-412-automations.
  pedd branch check [--head <branch>] [--target <branch>] [--sha <commit>]
      The CI branch check: the head's name, its target and where it was cut from.

      <change> is CHG-nnn or the change branch's name. --no-push builds the branch without pushing.
      --remote <name> (default origin).

  pedd sweep <change> [--stages specify,architect,design,plan] [--all] [--ask-all] [--accept-recommended]
             [--from <dir>] [--json]
      Every question the stages ahead of a change still have, in one sheet (ARCH-16): one finder per
      stage, a session that only reads (workspace.yaml agents.finder, default claude -p with read-only
      tools), merged, weighed, the high ones asked and the rest shown decided. Writes
      <spec>/changes/<change>/sweep.md. --from: a folder of <stage>.json findings instead of finders.
  pedd sweep <change> answer [--as client|builder] "all as recommended, except 3: b, 7: monthly"
      The one reply: records each answer, says where it goes, reopens what an answer changed. The client
      answers the specify questions, the product engineer the architect and design ones; --as takes
      only that person's. The plan's are decided by the AI.

  pedd records <change> commit|pr|tasks|report|accept [--json]
      That nothing went unrecorded (ARCH-11), counted, never judged:
        commit  a task commit's Spec section against the task's deltas: --commit <ref> (default HEAD);
                the task from --task, or the ID that opens the subject (feat(x): 1.1 … → 1.1)
        pr      the implementation PR's Spec section against every delta of the change: --body <file|->
                or the GitHub event
        tasks   every task of the checklist ticked with its commit: --checklist <file|->, the commits
                read from --branch (default HEAD)
        report  every delta in the Acceptance Report, heaviest first: changes/<change>/reports/, or --report
        accept  every delta decided: keep, change or reject

  pedd weigh <change> [--fan-out DLT-0001=3,DLT-0002=1] [--root <dir>] [--json]
      The weight of each assumption and deviation of a change, high, medium or low, with the factors
      that set it, heaviest first, those with the same target and reason grouped (ARCH-23).
      --fan-out: how many tasks build on each, while the plan's dependencies are not read.

  pedd step start <stage> [--change CHG-nnn] [--prd <path in the spec>] [--flow F<n>] [--piece a,b]
      start_step: a step's clock, stamped by the tool, with the person's git user.email; prints the step's
      ID. Its piece kinds: --piece, else the flow's Piece: line, else every one the PRD names.
  pedd step deliver|pass|reject [<step>]
      deliver_step, and the judge's verdict. Without <step>: the person's open step. A rejected step opens again.

  pedd time [--change CHG-nnn | --prd <path in the spec>] [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--json]
      Hours of people, from the messages each person typed (never their words), by stage, person,
      piece kind and credit (workspace.yaml pieces). 15 minutes between messages, 2 for the last.

  pedd install [--from <OpenPEDD checkout>] [--link] [--force] [--root <dir>]
      The skills and agents into .claude/skills and .claude/agents: from the OpenPEDD checkout this pedd
      runs from, or --from another. --link links them instead of copying, to try work not merged yet.
      A folder of the same name that is not OpenPEDD's is kept, unless --force. The permission rules,
      the read hook and the MCP are not installed yet.

  pedd version · pedd help

Not built yet: ${Object.keys(NOT_BUILT).join(', ')}. Run one for why.`;

/** Reads `--flag value` and `--flag` (boolean) options out of the arguments. */
function options(args: string[], booleans: string[] = []): { opts: Options; rest: string[] } {
  const opts: Options = {}, rest: string[] = [];
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (!a.startsWith('--')) { rest.push(a); continue; }
    const key = a.slice(2);
    if (booleans.includes(key)) opts[key] = true;
    else opts[key] = args[++i];
  }
  return { opts, rest };
}

/** The loose items of the working tree and of the base, and what changed between them (F3). */
function looseState(root: string, ws: Workspace, files: Map<string, string>, model: Spec, against: string): { now: Loose; base: Loose | null; changed: ReturnType<typeof changedPaths> | null } {
  const sources = viewSources(root, ws, files);
  const now = viewData(model, sources).loose;
  const baseFiles = filesAt(root, against, [ws.spec]);
  if (!baseFiles) return { now, base: null, changed: null };
  // The base keeps the working tree's other sources: only the spec is compared.
  const base = viewData(readSpec(baseFiles, { root: ws.spec }), { ...sources }).loose;
  return { now, base, changed: changedPaths(root, against) };
}

async function check(args: string[], { cwd, out }: Io): Promise<number> {
  const { opts } = options(args, ['json']);
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const files = readFiles(root);
  const model = readSpec(files, { root: ws.spec });
  const against = opts.against || 'HEAD';
  const before = (path: string): string | null => {
    try { return execFileSync('git', ['show', `${against}:${path}`], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }); } catch { return null; }
  };
  const only = opts.only ? opts.only.split(',') : CHECKS;
  const loose = only.includes('loose') ? looseState(root, ws, files, model, against) : null;
  const results = runChecks(model, { root, spec: ws.spec, budgets: ws.budgets, before, only, loose, team: ws.data.team });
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

async function view(args: string[], { cwd, out, err }: Io): Promise<number> {
  const { opts, rest } = options(args, ['watch', 'no-open']);
  const root = resolve(cwd, opts.root || '.');
  const target = viewTarget(rest, opts);
  const locale = viewLocale(root, opts.locale);
  if (opts.format === 'mermaid') { out(mermaidOf(buildViews(root), target, locale).trimEnd()); return 0; }
  const summary = (data: ReturnType<typeof buildViews>) => {
    const n = data.loose.length;
    out(`${green('✓')} ${Object.values(data.views).filter((v) => !v.empty).length} of ${Object.keys(data.views).length} views, ${n ? yellow(`${n} loose`) : 'nothing loose'}`);
  };
  if (opts.watch) {
    const w = await watchViews(root, { open: (target.kind ? target : null) as OpenAt, port: Number(opts.port) || 0, locale, onBuild: (data, e) => (e ? err(red(`✗ ${e.message}`)) : summary(data!)) });
    out(`Serving the views on ${w.url} · rebuilt on each save of the spec · ctrl-c to stop`);
    if (!opts['no-open']) openInBrowser(w.url);
    await new Promise<void>((done) => process.once('SIGINT', () => { w.close(); done(); }));
    return 0;
  }
  const data = buildViews(root);
  const open = target.kind ? target : { kind: firstView(data) };
  const page = writeViews(root, data, open as OpenAt, { locale });
  summary(data);
  out(`  ${page}${target.kind ? ` · opens on ${target.kind}${target.id ? ` ${target.id}` : ''}` : ` · opens on ${open.kind}`}`);
  if (!opts['no-open'] && !process.env.CI) openInBrowser(page);
  return 0;
}

function weighCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts, rest } = options(args, ['json']);
  const change = rest[0];
  if (!/^CHG-\d+$/.test(change || '')) { err(red('✗ usage: pedd weigh CHG-nnn [--json]')); return 2; }
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const model = readSpec(readFiles(root), { root: ws.spec });
  const dependents: Record<string, number> = Object.fromEntries((opts['fan-out'] || '').split(',').filter(Boolean).map((kv: string) => {
    const [id, n] = kv.split('=');
    return [id.trim(), Number(n)];
  }));
  const r = weighChange(model, change, { dependents });
  if (opts.json) { out(JSON.stringify(r, null, 2)); return r.found ? 0 : 1; }
  if (!r.found) { err(red(`✗ ${change} has no deltas in ${ws.spec}/changes/${change}/deltas/`)); return 1; }
  const color = { high: red, medium: yellow, low: green };
  const n = r.groups.reduce((a, g) => a + g.items.length, 0);
  out(`${change}: ${n} assumption(s) and deviation(s), ${r.groups.length} decision(s), heaviest first`);
  for (const g of r.groups) {
    const lead = g.items[0];
    out(`${color[g.weight](g.weight.padEnd(6))} ${lead.title || lead.id} (${g.items.map((i) => i.id).join(', ')})`);
    for (const i of g.items) {
      out(`       ${i.says.replace(/^\w+ · /, '')}`);
      if (i.missing.length) out(yellow(`       ! ${i.id} does not write ${i.missing.map((f) => `\`${f}\``).join(', ')}`));
    }
  }
  if (r.other.length) out(`Not weighed (${r.other.map((o) => o.type || 'no type').filter((v, k, a) => a.indexOf(v) === k).join(', ')}): ${r.other.map((o) => o.id).join(', ')}`);
  return 0;
}

async function sweepCmd(args: string[], { cwd, out, err }: Io): Promise<number> {
  const { opts, rest } = options(args, ['all', 'ask-all', 'accept-recommended', 'json']);
  const [change, sub, ...words] = rest;
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const color = { high: red, medium: yellow, low: green };
  if (sub === 'answer') {
    const r = sweepAnswer(root, ws, change, words.join(' '), { who: opts.as || null });
    if (opts.json) { out(JSON.stringify(r.state, null, 2)); return 0; }
    const answered = r.state.questions.filter((q) => q.answer);
    out(`${change}: ${answered.length} of ${r.state.questions.length} answered · ${r.paths.sheet}`);
    for (const q of answered) out(`  ${String(q.n).padStart(2)} ${q.answer!.open ? yellow('open') : q.answer!.by === 'person' ? green('you ') : 'rec '} ${q.about} → ${q.answer!.goesTo.replace(/`/g, '')}`);
    if (r.unknown.length) err(yellow(`! no question numbered ${r.unknown.join(', ')}`));
    if (r.reopened.length) out(yellow(`Round ${r.state.round}: ${r.reopened.join(', ')} assumed an answer you changed. pedd sweep ${change} rewrites only those; then answer them.`));
    return 0;
  }
  if (sub) throw new SweepError(`pedd sweep ${change} ${sub}: the only subcommand is answer`);
  const model = readSpec(readFiles(root), { root: ws.spec });
  const stages = opts.stages ? opts.stages.split(',').map((s: string) => s.trim()).filter(Boolean) : null;
  const r = await runSweep(root, ws, model, change, { stages, all: opts.all, askAll: opts['ask-all'], acceptRecommended: opts['accept-recommended'], from: opts.from });
  if (opts.json) { out(JSON.stringify(r.state, null, 2)); return r.state.notRun!.length ? 1 : 0; }
  const s = r.state as typeof r.state & { ran: string[]; notRun: { stage: string; why: string }[]; dropped: unknown[]; rejected: { stage: string; problems: string[] }[] };
  if (r.round === 2) {
    const open = s.questions.filter((q) => q.reopened && !q.answer);
    out(`${change}: round 2 · ${open.length} question(s) rewritten with your answers · ${r.paths.sheet}`);
    for (const q of open) out(`  ${String(q.n).padStart(2)} ${color[q.weight](q.weight.padEnd(6))} ${q.about}`);
    for (const n of s.notRun) err(red(`✗ the ${n.stage} finder did not run: ${n.why}`));
    if (open.length) out(`  Answer them: pedd sweep ${change} answer "${open[0].n}: a"`);
    return s.notRun.length ? 1 : 0;
  }
  if (!s.ran.length && !s.notRun.length) { out(`${change}: no stage ahead to sweep (its PRDs are ${r.where.least}); --all sweeps every stage`); return 0; }
  const pending = pendingFor(s);
  const asked = s.questions.filter((q) => isAsked(q, { askAll: s.askAll }) && !q.answer);
  const byAi = s.questions.filter((q) => q.answer?.by === 'ai').length;
  out(`${change}: swept ${s.ran.join(', ') || 'nothing'} · ${s.questions.length} question(s): ${pending.client} for the client, ${pending.builder} for the product engineer, ${s.questions.length - asked.length - byAi} decided by recommendation, ${byAi} decided by the AI · ${s.dropped.length} already answered`);
  for (const q of s.questions) out(`  ${String(q.n).padStart(2)} ${color[q.weight](q.weight.padEnd(6))} ${q.answer ? '✓ ' : ''}${q.about}${q.who === 'ai' ? ' (the AI)' : isAsked(q, { askAll: s.askAll }) ? ` (${q.who === 'client' ? 'the client' : 'the product engineer'})` : ''}`);
  for (const x of s.rejected) out(yellow(`  ! a ${x.stage} question was left out: it ${x.problems.join(', ')}`));
  for (const n of s.notRun) err(red(`✗ the ${n.stage} finder did not run: ${n.why}`));
  out(`  ${r.paths.sheet}`);
  if (asked.length) out(`  Answer in one reply each: pedd sweep ${change} answer --as client|builder "all as recommended, except 3: b"`);
  return s.notRun.length ? 1 : 0;
}

function recordsCmd(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['json']);
  const [change, moment] = rest;
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const model = readSpec(readFiles(root), { root: ws.spec });
  // `records` throws on a moment it does not know, so a result is always given here.
  const r = records({ root, cwd, ws, model, git: new Git(root), change, moment, opts })! as { ok: boolean; problems: { what: string; fix: string }[]; task?: string };
  if (opts.json) { out(JSON.stringify(r, null, 2)); return r.ok ? 0 : 1; }
  const label = ({ commit: `the commit${r.task ? ` of task ${r.task}` : ''}`, pr: 'the implementation PR', tasks: 'the task checklist', report: 'the Acceptance Report', accept: 'the decisions' } as Record<string, string>)[moment];
  if (r.ok) { out(green(`✓ ${change}: ${label} records everything`)); return 0; }
  for (const p of r.problems) out(red(`✗ ${p.what}`) + `\n    fix: ${p.fix}`);
  out(red(`✗ ${change}: ${label}: ${r.problems.length} problem(s)`));
  return 1;
}

function branch(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['no-push']);
  const [sub, ...params] = rest;
  const git = new Git(cwd, opts.remote || 'origin');
  const root = git.run(['rev-parse', '--show-toplevel'])!;
  const ws = readWorkspace(root);
  const push = !opts['no-push'];
  const report = (r: Cut) => {
    out(r.branch);
    out(`  from ${r.from}${r.id ? ` · ${r.id}` : ''}${r.existed ? ` · already on ${git.remote}: commit each task on it` : r.pushed === false ? ' · not pushed (--no-push)' : ` · pushed to ${git.remote}`}`);
    if (r.clashed?.length) out(`  numbering clashed with ${r.clashed.join(', ')} on another branch; took the next`);
    return 0;
  };
  switch (sub) {
    case 'change':
    case 'request': return report(cutChange(git, ws, { slug: params.join(' '), track: opts.track, push }));
    case 'design':
    case 'architecture': return report(cutChild(git, ws, { kind: sub, change: need(params[0], `pedd branch ${sub} <change>`), push }));
    case 'impl':
    case 'implementation': return report(cutChild(git, ws, { kind: 'implementation', change: need(params[0], 'pedd branch implementation <change>'), push }));
    case 'task': throw new BranchError('a task has no branch: it is one commit on the implementation branch (ARCH-06). pedd branch implementation <change>');
    case 'edit': return report(cutEdit(git, ws, { change: need(params[0], 'pedd branch edit <change>'), push }));
    case 'rename': {
      const r = renameChange(git, ws, { change: need(params[0], 'pedd branch rename <change> --track <track>'), track: opts.track, key: opts.key, push });
      if (!r.renamed) { out(`${r.branch}: already named so`); return 0; }
      out(r.branch);
      out(`  renamed from ${r.from}${r.pushed === false ? ' · not pushed (--no-push)' : ` · ${r.from} deleted on ${git.remote}`}`);
      return 0;
    }
    case 'check': {
      git.run(['fetch', '--prune', git.remote], { allowFail: true });
      const head = opts.head || process.env.GITHUB_HEAD_REF || git.currentBranch();
      const target = opts.target || process.env.GITHUB_BASE_REF || ws.branches.base;
      const r = checkBranch(git, ws, { head, target, commit: opts.sha || 'HEAD' });
      if (r.ok) { out(green(`✓ ${head} → ${target}: a ${r.kind} branch, cut from the right branch`)); return 0; }
      for (const p of r.problems) out(red(`✗ ${p}`));
      if (r.fix) out(`  fix: ${r.fix}`);
      return 1;
    }
    case undefined: throw new BranchError('pedd branch change|design|architecture|implementation|edit|rename|check … (pedd help)');
    default:
      throw new BranchError(`pedd branch ${sub}: cutting a branch from a tracker issue needs the tracker adapter (ARCH-15), not built yet. Name the kind: pedd branch change|design|architecture|implementation|edit …`);
  }
}

/** The project's root: --root, else the git top level of cwd, else cwd. */
function projectRoot(cwd: string, opts: Options): string {
  if (opts.root) return resolve(cwd, opts.root);
  try { return execFileSync('git', ['rev-parse', '--show-toplevel'], { cwd, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return cwd; }
}

function stepCmd(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['json']);
  const [sub, arg] = rest as (string | undefined)[];
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  let e;
  if (sub === 'start') {
    e = startStep(root, { stage: arg ?? '', change: opts.change || null, prd: opts.prd || null, flow: opts.flow || null, pieces: opts.piece ? String(opts.piece).split(',').map((p) => p.trim()).filter(Boolean) : null, spec: ws.spec, as: opts.as || null });
  } else if (sub === 'deliver' || sub === 'pass' || sub === 'reject') {
    e = closeStep(root, { to: ({ deliver: 'delivered', pass: 'passed', reject: 'rejected' } as const)[sub], step: arg || null, as: opts.as || null });
  } else throw new StepError('pedd step start|deliver|pass|reject … (pedd help)');
  if (opts.json) { out(JSON.stringify(e)); return 0; }
  out(e.id);
  out(`  ${e.to} · ${e.stage}${e.prd ? ` · ${e.prd}${e.flow ? ` ${e.flow}` : ''}` : ''}${e.pieces.length ? ` · ${e.pieces.join(', ')}` : ''} · ${e.actor} · ${e.at}`);
  return 0;
}

function timeCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const catalog: Record<string, unknown> = ws.data.pieces && typeof ws.data.pieces === 'object' ? ws.data.pieces : {};
  const roles = rolesByEmail(teamOf(ws.data.team));
  const r = humanTime(readEvents(root), { change: opts.change || null, prd: opts.prd || null, since: opts.since || null, until: opts.until || null, catalog, roles });
  out(opts.json ? JSON.stringify(r, null, 2) : formatTime(r));
  return 0;
}

function need(v: string | undefined, usage: string): string {
  if (!v) throw new BranchError(`usage: ${usage}`);
  return v;
}

function installCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts } = options(args, ['link', 'force']);
  try {
    const r = install({ root: resolve(cwd, opts.root || '.'), from: opts.from, link: opts.link, force: opts.force });
    for (const it of r.items) out(`${it.result.startsWith('kept') ? yellow('!') : green('✓')} ${it.kind} ${it.name}: ${it.result}`);
    const n = (k: string) => r.items.filter((i) => i.kind === k && !i.result.startsWith('kept')).length;
    out(`\n${n('skill')} skills and ${n('agent')} agents in ${resolve(r.root, '.claude')}, from ${r.source}${r.link ? ' (linked: they follow that checkout\'s branch)' : ''}.`);
    out(yellow('Not run: the permission rules, the read hook and the MCP are not installed yet.'));
    return r.items.some((i) => i.result.startsWith('kept')) ? 1 : 0;
  } catch (e) {
    if (e instanceof InstallError) { err(red(e.message)); return 2; }
    throw e;
  }
}

async function initCmd(args: string[], io: Io): Promise<number> {
  const { opts } = options(args, ['yes', 'json', 'dry-run', 'allow-dirty']);
  try {
    const report = await init({
      root: resolve(io.cwd, opts.root || '.'), yes: opts.yes || opts.json, dryRun: opts['dry-run'], allowDirty: opts['allow-dirty'],
      project: opts.project, language: opts.language, locales: opts.locales ? String(opts.locales).split(',').map((x) => x.trim()).filter(Boolean) : undefined,
    }, io.ask ?? null);
    // The human clock (modules/workspace, the human clock): in every project, on OpenPEDD already too.
    const clock = installClock(resolve(io.cwd, opts.root || '.'), { dryRun: Boolean(opts['dry-run']) });
    if (opts.json) { io.out(JSON.stringify({ ...report, clock }, null, 2)); return 0; }
    for (const line of reportText(report)) io.out(line);
    io.out(`\nThe human clock${opts['dry-run'] ? ' (dry run: nothing written)' : ''}:`);
    for (const d of clock) io.out(`  ${d.what === 'already there' ? green('✓') : yellow(opts['dry-run'] ? '~' : '+')} ${d.path}: ${d.what}${d.backup ? ` · backup in ${d.backup}` : ''}`);
    io.out('  Each message a person types appends its time, never its words, to .pedd/trace/events.jsonl. Commit these files.');
    return 0;
  } catch (e) {
    if (e instanceof InitError) { io.err(red(`✗ ${e.message}`)); return e.code; }
    throw e;
  }
}

export async function main(argv: string[], io: Io): Promise<number> {
  const [command, ...args] = argv;
  try {
    switch (command) {
      case 'check': return await check(args, io);
      case 'branch': return branch(args, io);
      case 'view': return await view(args, io);
      case 'weigh': return weighCmd(args, io);
      case 'records': return recordsCmd(args, io);
      case 'sweep': return await sweepCmd(args, io);
      case 'step': return stepCmd(args, io);
      case 'time': return timeCmd(args, io);
      case 'install': return installCmd(args, io);
      case 'init': return await initCmd(args, io);
      case 'version': case '--version': io.out(VERSION); return 0;
      case undefined: case 'help': case '--help': io.out(HELP); return 0;
      default:
        if (NOT_BUILT[command]) { io.err(`pedd ${command} is not built yet: ${NOT_BUILT[command]}.`); return 3; }
        io.err(`pedd: unknown command "${command}". pedd help lists them.`);
        return 2;
    }
  } catch (e) {
    if (e instanceof BranchError || e instanceof SweepError || e instanceof RecordsError || e instanceof StepError || e instanceof ClockError) { io.err(red(`✗ ${e.message}`)); return 1; }
    if (e instanceof ViewError) { io.err(red(`✗ ${e.message}`)); return 2; }
    throw e;
  }
}
