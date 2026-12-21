// pedd check: the spec checks, on the model @openpedd/reader gives (DEC-26).
//
//   frontmatter   each document's frontmatter reads, and carries the fields every document starts with
//   links         relative links to a missing file or anchor
//   size          token budgets per document (RULE-04): a warning, never a failure (DEC-49)
//   status        each PRD's status is that of its least advanced requirement (DEC-28, ENT-03)
//   criteria      each criterion of a requirement being built or later has a test named with its ID (DEC-48)
//   locked        each test locked in tests.lock at the end of build·tests is as it was locked (DEC-50)
//   diagrams      a flow that names an outside service or something asynchronous and has no sequence: a
//                 warning, never a failure (ARCH-24, DEC-50)
//   screens       the screen map against the modules (ARCH-30, DEC-54): each module has a screen, each
//                 screen a module, each tab its PRD, each permission is in the matrix, each role lands
//   items         an item of the definition that others already use and nobody wrote: a warning, never a
//                 failure (ARCH-24, DEC-57)
//   rules         a policy with no Comes from or If broken, a decision table's case with no Result: warnings (DEC-67)
//   repeated      a datum written outside the item that decides it: a PRD's permission matrix, a transition's
//                 `By`, a glossary definition next to its `Defined in`: warnings, never failures (DEC-68)
//   business      the objectives, roles and processes: a contradiction fails, what is still to write warns
//   use-cases     the list of use cases against the roles, the processes, the modules and the PRDs' flows: a
//                 contradiction fails, what is still to write warns (DEC-59); without a list, nothing
//   loose         nothing stands alone (RULE-27): fails on each loose item the change adds or touches,
//                 lists the rest as pressure (modules/views, loose items)
//   team          workspace.yaml `team`: each person holds one or more roles of ENT-24, one email each
//   commits       each commit the change adds, merges aside, has a title with a type (ARCH-06, DEC-55); a
//                 warning, since a new practice enters as recommended (modules/workspace/baseline)
//
// Each check gives { name, failures: [{ path, line?, message }], warnings: [...] }.
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join, posix } from 'node:path';
import { REQUIREMENT_STATUSES, leastAdvanced, markdown, readBusiness, readItems, readUseCases } from '@openpedd/reader';
import type { Loose, Spec } from '@openpedd/reader';
import { teamOf } from './team.js';


/** One thing a check found. `loose` carries the loose item it came from. */
export interface Finding { path: string; line?: number; message: string; loose?: Loose }
export interface CheckResult { name: string; failures: Finding[]; warnings: Finding[] }

/** For `loose`: the loose items of the working tree and of the base, and the paths changed against it. */
export interface LooseInput { now: Loose[]; base: Loose[] | null; changed?: Set<string> | null }

export interface CheckOptions {
  root?: string;
  spec?: string;
  budgets?: Record<string, number>;
  before?: (path: string) => string | null | undefined;
  only?: string[];
  loose?: LooseInput | null;
  /** workspace.yaml's `team`, as parsed; for `team`. */
  team?: unknown;
  /** For `items`: the keys of the items the code holds, from workspace.yaml's `views`. */
  inCode?: string[];
  /** For `criteria`: the text of each test file of the code; null skips the check. */
  tests?: string[] | null;
  /** For `locked`: each line of tests.lock with the file's hash now (null: the file is gone); null skips the check. */
  locked?: LockedTest[] | null;
  /** For `commits`: the commits the change adds, merges aside; null skips the check. */
  commits?: CommitTitle[] | null;
}

/** A commit and its title. */
export interface CommitTitle { sha: string; title: string }

/** One line of tests.lock, and the hash of its file now. */
export interface LockedTest { path: string; hash: string; now: string | null }

/** What each check is handed. */
interface Context { root: string; spec: string; budgets: Record<string, number>; before: (path: string) => string | null | undefined; loose: LooseInput | null; tests: string[] | null; locked: LockedTest[] | null; team: unknown; commits: CommitTitle[] | null; inCode: string[] }

export const CHECKS = ['frontmatter', 'links', 'size', 'status', 'criteria', 'locked', 'diagrams', 'screens', 'items', 'business', 'use-cases', 'rules', 'repeated', 'loose', 'team', 'commits'];

/** The types a commit title starts with (ARCH-06, commit titles): commitlint's conventional ones, and `spec`. */
export const COMMIT_TYPES = ['build', 'chore', 'ci', 'docs', 'feat', 'fix', 'perf', 'refactor', 'revert', 'spec', 'style', 'test'];

const TYPED = new RegExp(`^(?:${COMMIT_TYPES.join('|')})(?:\\([^()\\s][^()]*\\))?!?: \\S`);
const REQUEST = /^(?:DEV|CHG)-\d{3,} · request: [a-z0-9]+(?:-[a-z0-9]+)*$/;

/** Whether a title has the shape ARCH-06 asks: `<type>(<area>): <what changed>`, or a request's first commit. */
export const isCommitTitle = (title: string): boolean => TYPED.test(title) || REQUEST.test(title);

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
export const criterionIds = (model: Spec): string[] => model.requirements.flatMap((r) => r.criteria.map((c) => (c.includes('.') ? c : `${r.id}.${c}`)));

/**
 * `pedd lock`: tests.lock's new text, with every test file that names a criterion, plus the files
 * already locked that are still there; and which files are new or changed since the last lock.
 */
export function lockTests(model: Spec, files: { path: string; text: string }[], old: LockedTest[] | null): { text: string; added: string[]; changed: string[] } {
  const ids = criterionIds(model);
  const was = new Map((old || []).map((l) => [l.path, l.hash]));
  const lines = new Map<string, string>();
  for (const f of files) if (was.has(f.path) || ids.some((id) => f.text.includes(id))) lines.set(f.path, hashOf(f.text));
  const added = [...lines.keys()].filter((p) => !was.has(p));
  const changed = [...lines.keys()].filter((p) => was.has(p) && was.get(p) !== lines.get(p));
  const text = [...lines].sort(([a], [b]) => a.localeCompare(b)).map(([p, h]) => `${h}  ${p}`).join('\n');
  return { text: text ? `${text}\n` : '', added, changed };
}

/** A requirement from here on has code, so each of its criteria needs its test. */
const BUILT = ['building', 'in_review', 'accepted', 'changing', 'live'];

/** A test file of the code, by its name. */
export const isTestFile = (path: string): boolean => /(^|\/)(test|tests|__tests__)\/|\.(test|spec)\.[cm]?[jt]sx?$|(^|\/)test_[^/]*\.py$|_test\.(py|go)$/.test(path) && !/(^|\/)node_modules\//.test(path);

const FIELDS = ['title', 'description', 'owner', 'version', 'updated'];

/** English prose averages about 4 characters per token (RULE-04). */
export const tokens = (text: string): number => Math.ceil(text.length / 4);

/**
 * The budget of a document (RULE-04), with workspace.yaml's `budgets` over the defaults: by layer
 * (`foundations: 2000`) or by folder or file, a key with a slash (`foundations/business-map/: 8000`); the
 * longest one that holds the document wins over its layer.
 */
export function budgetOf(path: string, spec: string, budgets: Record<string, number> = {}): number | null {
  const rel = path.startsWith(`${spec}/`) ? path.slice(spec.length + 1) : null;
  if (rel === null) return null;
  const b: Record<string, number> = { modules: 4000, foundations: 2000, glossary: 4000, decisions: 1000, open: 2000, deltas: 1000, 'foundations/business-map/': 8000, ...budgets };
  const folder = Object.keys(b).filter((k) => k.includes('/') && (rel === k || rel.startsWith(k.endsWith('/') ? k : `${k}/`))).sort((x, y) => y.length - x.length)[0];
  if (folder) return Number(b[folder]);
  if (rel === 'foundations/glossary.md') return b.glossary;
  if (/^changes\/(archive\/)?(?:DEV|CHG)-\d+\/deltas\//.test(rel)) return b.deltas;
  return b[rel.split('/')[0]] ?? null;
}

const isDefinition = (path: string, spec: string): boolean => new RegExp(`^${spec}/changes/(archive/)?(?:DEV|CHG)-\\d+/definition\\.md$`).test(path);

function frontmatterCheck(model: Spec, { spec }: Context) {
  const failures: Finding[] = [], warnings: Finding[] = [];
  for (const p of model.problems.filter((x) => x.kind === 'frontmatter')) failures.push({ path: p.path, line: p.line, message: p.message });
  for (const d of model.documents) {
    if (!d.path.startsWith(`${spec}/`) || isDefinition(d.path, spec)) continue;
    if (!d.hasFrontmatter) { warnings.push({ path: d.path, message: 'no frontmatter' }); continue; }
    if (d.frontmatterProblems.length) continue;
    const missing = FIELDS.filter((f) => !d.frontmatter[f]);
    if (missing.length) failures.push({ path: d.path, line: 1, message: `the frontmatter lacks ${missing.map((f) => `\`${f}\``).join(', ')}` });
  }
  return { failures, warnings };
}

function linksCheck(model: Spec, { root }: Context) {
  const failures: Finding[] = [];
  const anchors = new Map(model.documents.map((d) => [d.path, new Set(d.headings.flatMap((h) => [h.anchor, markdown.slug(h.text)]))]));
  for (const d of model.documents) {
    const text = markdown.stripCode(d.text);
    for (const [, target] of text.matchAll(/\]\(([^)\s]+)\)/g)) {
      if (/^(https?:|mailto:)/.test(target)) continue;
      const [file, anchor] = target.split('#');
      const resolved = file ? posix.normalize(posix.join(posix.dirname(d.path), file)) : d.path;
      if (!anchors.has(resolved) && !existsSync(join(root, resolved))) { failures.push({ path: d.path, message: `→ ${target}: file not found` }); continue; }
      if (anchor && resolved.endsWith('.md') && !(anchors.get(resolved)?.has(anchor))) failures.push({ path: d.path, message: `→ ${target}: anchor not found` });
    }
  }
  return { failures, warnings: [] };
}

function sizeCheck(model: Spec, { spec, budgets, before }: Context) {
  const failures: Finding[] = [], warnings: Finding[] = [];
  for (const d of model.documents) {
    const budget = budgetOf(d.path, spec, budgets);
    if (!budget) continue;
    const now = tokens(d.text);
    if (now <= budget) continue;
    const was = before(d.path);
    warnings.push({ path: d.path, message: `${now} tokens, budget ${budget}${was != null && now <= tokens(was) ? ' (did not grow)' : ''}` });
  }
  return { failures, warnings };
}

function statusCheck(model: Spec) {
  const failures: Finding[] = [];
  const known = (s: string | null) => REQUIREMENT_STATUSES.includes(s as string);
  for (const prd of model.prds) {
    if (prd.status && !known(prd.status)) failures.push({ path: prd.path, line: 1, message: `status \`${prd.status}\` is not one of ${REQUIREMENT_STATUSES.join(', ')}` });
    const own = prd.requirements.filter((r) => r.statusFrom === 'column');
    for (const r of own) if (!known(r.status)) failures.push({ path: prd.path, message: `${r.id}: status \`${r.status}\` is not one of ${REQUIREMENT_STATUSES.join(', ')}` });
    // DEC-28: without the column, each requirement shows the PRD's status, so there is nothing to disagree.
    if (!own.length || !prd.status) continue;
    const least = leastAdvanced(prd.requirements.map((r) => r.status));
    if (least && least !== prd.status) failures.push({ path: prd.path, line: 1, message: `status \`${prd.status}\`, but its least advanced requirement is \`${least}\` (DEC-28)` });
  }
  return { failures, warnings: [] };
}

function criteriaCheck(model: Spec, { tests }: Context) {
  const failures: Finding[] = [], warnings: Finding[] = [];
  if (!tests) return { failures, warnings };
  const all = tests.join('\n');
  for (const r of model.requirements) {
    if (!BUILT.includes(r.status as string)) continue;
    for (const c of r.criteria) {
      const id = c.includes('.') ? c : `${r.id}.${c}`;
      if (!all.includes(id)) failures.push({ path: r.prd, message: `${id}: no test is named with it` });
    }
  }
  return { failures, warnings };
}

function lockedCheck(_model: Spec, { locked }: Context) {
  const failures: Finding[] = [];
  for (const l of locked || []) {
    if (l.now === null) failures.push({ path: l.path, message: `locked in ${LOCK}, but gone: a deviation removes the test and its line together, listed in the PR's Spec section` });
    else if (l.now !== l.hash) failures.push({ path: l.path, message: `changed after it was locked red: if the test is wrong, it is a deviation: the test and its line (pedd lock) change together, listed in the PR's Spec section, and a person approves it at the merge` });
  }
  return { failures, warnings: [] };
}

/** What makes a flow need a sequence, in words a steps table uses, in English or Spanish (ARCH-24, when a diagram is drawn). */
const NEEDS_SEQUENCE = /\b(webhooks?|callbacks?|queues?|queued|scheduled jobs?|cron|retr(?:y|ies|ied)|asynchronous(?:ly)?|async|third[- ]party|outside services?|external services?|payment provider|OAuth|signed tokens?|segundo plano|servicios? externos?|pasarela de pagos?|tareas? programadas?|as[ií]ncronic[oa]s?|as[ií]ncron[oa]s?)\b/i;

function diagramsCheck(model: Spec) {
  const warnings: Finding[] = [];
  for (const prd of model.prds) {
    const doc = model.documents.find((d) => d.path === prd.path);
    if (!doc) continue;
    const lines = doc.text.split('\n');
    for (let i = 0; i < lines.length; i++) {
      const h = lines[i].match(/^(#{2,4})\s+(F\d+\b.*)$/);
      if (!h) continue;
      let j = i + 1, sequence = false;
      for (; j < lines.length; j++) {
        const n = lines[j].match(/^(#{1,6})\s+(.*)$/);
        if (!n) continue;
        if (n[1].length <= h[1].length) break;
        if (/^sequence\b/i.test(n[2])) sequence = true;
      }
      const word = !sequence && lines.slice(i + 1, j).join('\n').match(NEEDS_SEQUENCE);
      if (word) warnings.push({ path: prd.path, line: i + 1, message: `${h[2].replace(/\s*\[#.*\]$/, '')} names "${word[0]}" and has no #### Sequence: architect can draw one with you (ARCH-24)` });
    }
  }
  return { failures: [], warnings };
}

/** Where a product keeps its screen map (ARCH-30). */
export const SCREEN_MAP = 'foundations/architecture/screen-map.md';

/** The rows of the table under a `## <heading>`, each as its trimmed cells, with its line. */
function tableUnder(text: string, heading: string): { cells: string[]; line: number }[] {
  const lines = text.split(/\r?\n/);
  const start = lines.findIndex((l) => l.replace(/^##\s+/, '').trim().toLowerCase() === heading.toLowerCase() && l.startsWith('## '));
  if (start < 0) return [];
  const rows: { cells: string[]; line: number }[] = [];
  let header = false;
  for (let i = start + 1; i < lines.length && !/^#{1,2}\s/.test(lines[i]); i++) {
    const l = lines[i].trim();
    if (!l.startsWith('|')) { if (header) break; continue; }
    if (!header) { header = true; continue; }
    if (/^\|[\s|:-]+\|$/.test(l)) continue;
    rows.push({ cells: l.slice(1, -1).split('|').map((c) => c.trim()), line: i + 1 });
  }
  return rows;
}

const codes = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
const plain = (cell: string): string => cell.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[`*_]/g, '').trim();
const none = (cell: string): boolean => ['', '—', '-'].includes(plain(cell));

/**
 * ARCH-30: the screen map crossed with the modules. With no map nothing is asked: a product with no
 * screens has none.
 */
function screensCheck(model: Spec, { spec }: Context) {
  const failures: Finding[] = [];
  const path = `${spec}/${SCREEN_MAP}`;
  const map = model.documents.find((d) => d.path === path);
  if (!map) return { failures, warnings: [] };
  // Each module, with the PRD files that are not deprecated: `prd`, `receiving`…
  const modules = new Map<string, string[]>();
  for (const prd of model.prds) {
    const file = posix.basename(prd.path, '.md');
    if (!prd.module || file === 'README') continue;
    modules.set(prd.module, [...(modules.get(prd.module) ?? []), ...(prd.status === 'deprecated' ? [] : [file])]);
  }
  // The permission matrix, when the spec has one: a document whose file name says permissions.
  const matrix = model.documents.filter((d) => d.path.startsWith(`${spec}/`) && /permissions?[^/]*\.md$/i.test(d.path)).map((d) => d.text).join('\n');
  const shown = new Set<string>(), screens = new Set<string>();
  for (const { cells, line } of tableUnder(map.text, 'Screens')) {
    const [, screen = '', module = '', tabs = '', permission = ''] = cells;
    const label = none(screen) ? 'a row with no screen' : plain(screen);
    if (!none(screen)) screens.add(plain(screen).toLowerCase());
    if (none(module)) continue;
    const link = module.match(/\]\(([^)#\s]+)/)?.[1];
    const name = link ? posix.normalize(posix.join(posix.dirname(path), link)).slice(`${spec}/modules/`.length).split('/')[0] : (codes(module)[0] ?? plain(module));
    if (!modules.has(name)) { failures.push({ path, line, message: `${label}: its module ${plain(module)} has no PRD in modules/ (ARCH-30)` }); continue; }
    shown.add(name);
    const files = modules.get(name) as string[];
    for (const tab of codes(tabs)) if (!files.includes(tab.replace(/\.md$/, ''))) failures.push({ path, line, message: `${label}: tab \`${tab}\` is no PRD of ${name} that is not deprecated (RULE-54)` });
    const perm = codes(permission)[0];
    if (perm && matrix && !matrix.includes(`\`${perm}\``)) failures.push({ path, line, message: `${label}: permission \`${perm}\` is not in the permission matrix (ARCH-30)` });
  }
  for (const [name, files] of modules) if (files.length && !shown.has(name)) failures.push({ path, message: `module ${name} is on no screen: add its row, or one with Screen — when it has none (RULE-54)` });
  for (const { cells, line } of tableUnder(map.text, 'Landing')) {
    const [role = '', lands = ''] = cells;
    if (none(lands)) failures.push({ path, line, message: `${plain(role)} lands nowhere (RULE-55)` });
    else if (!screens.has(plain(lands).toLowerCase())) failures.push({ path, line, message: `${plain(role)} lands on ${plain(lands)}, which is no screen of the map (RULE-55)` });
  }
  return { failures, warnings: [] };
}

/**
 * ARCH-24: an item written before what it needs first. One warning per item nobody wrote, with those that
 * already use it, so each line is one thing to write. A record may not apply, so none is asked for.
 */
function itemsCheck(model: Spec, { inCode }: Context) {
  const items = readItems(model, { inCode });
  const warnings: Finding[] = [];
  for (const i of items) {
    if (i.written !== false || i.record) continue;
    const users = items.filter((x) => x.written && x.needs.includes(i.key)).map((x) => x.name);
    if (users.length) warnings.push({ path: i.at, message: `${i.name} is not found, and ${users.join(', ')} ${users.length > 1 ? 'need' : 'needs'} it first (ARCH-24)` });
  }
  return { failures: [], warnings };
}

/**
 * DEC-58: the objectives, the roles and the processes. Two pieces that contradict each other fail; what is
 * still to write warns, since it is written over several conversations. A project whose files have their
 * names from before is asked for nothing new.
 */
function businessCheck(model: Spec) {
  const { findings } = readBusiness(model);
  const of = (kind: string): Finding[] => findings.filter((x) => x.kind === kind).map(({ path, line, message }) => ({ path, line, message: `${message} (DEC-58)` }));
  return { failures: of('contradiction'), warnings: of('missing') };
}

/** DEC-59: the list of use cases. A project with no list is asked for nothing: its flows are its use cases. */
function useCasesCheck(model: Spec) {
  const { findings } = readUseCases(model);
  const of = (kind: string): Finding[] => findings.filter((x) => x.kind === kind).map(({ path, line, message }) => ({ path, line, message: `${message} (DEC-59)` }));
  return { failures: of('contradiction'), warnings: of('missing') };
}

/**
 * DEC-67, the Rules item: each `## RULE-nn` of `foundations/rules/`. A `policy` says where it comes from and
 * what happens when it is broken; a decision table, its last column `Result`, answers every case. Both warn:
 * a rule is written over several conversations.
 */
function rulesCheck(model: Spec, { spec }: Context) {
  const warnings: Finding[] = [];
  for (const d of model.documents.filter((x) => x.path.startsWith(`${spec}/foundations/rules/`))) {
    const lines = d.text.split(/\r?\n/);
    let rule: { id: string; line: number; fields: Map<string, string> } | null = null;
    let table: { result: number; header: boolean } | null = null;
    const close = () => {
      if (!rule || plain(rule.fields.get('kind') ?? '').toLowerCase() !== 'policy') return;
      const missing = ['Comes from', 'If broken'].filter((k) => none(rule!.fields.get(k.toLowerCase()) ?? ''));
      if (missing.length) warnings.push({ path: d.path, line: rule.line, message: `${rule.id} is a policy with no ${missing.join(' and no ')}: ask who says so, and whether it stops, warns or is allowed (DEC-67)` });
    };
    lines.forEach((raw, i) => {
      const h = raw.match(/^##\s+(RULE-\d+)\b/);
      if (/^#{1,2}\s/.test(raw)) { close(); rule = h ? { id: h[1], line: i + 1, fields: new Map() } : null; table = null; return; }
      if (!rule) return;
      const l = raw.trim();
      if (!l.startsWith('|')) { table = null; return; }
      const cells = l.slice(1, -1).split('|').map((c) => c.trim());
      if (/^\|[\s|:-]+\|$/.test(l)) return;
      if (!table) { table = { result: plain(cells[cells.length - 1]).toLowerCase() === 'result' ? cells.length - 1 : -1, header: true }; return; }
      if (cells.length === 2 && table.result < 0) rule.fields.set(plain(cells[0]).toLowerCase(), cells[1]);
      if (table.result >= 0 && none(cells[table.result] ?? '')) warnings.push({ path: d.path, line: i + 1, message: `${rule.id}: the case ${cells.slice(0, table.result).map(plain).join(' · ')} has no result: ask it (DEC-67)` });
    });
    close();
  }
  return { failures: [], warnings };
}

/** Each table right under a heading that matches, at any level: its header, its rows and the line of each. */
function tablesAfter(text: string, heading: RegExp): { header: string[]; rows: { cells: string[]; line: number }[]; line: number }[] {
  const lines = text.split(/\r?\n/), out: { header: string[]; rows: { cells: string[]; line: number }[]; line: number }[] = [];
  const cells = (l: string) => l.trim().slice(1, -1).split('|').map((c) => c.trim());
  lines.forEach((l, i) => {
    const h = l.match(/^#{1,4}\s+(.*)$/);
    if (!h || !heading.test(h[1].replace(/\s*\[#[^\]]*\]\s*$/, '').trim())) return;
    let j = i + 1;
    while (j < lines.length && !lines[j].trim().startsWith('|') && !/^#{1,4}\s/.test(lines[j])) j++;
    if (j >= lines.length || !lines[j].trim().startsWith('|')) return;
    const t = { header: cells(lines[j]).map(plain), rows: [] as { cells: string[]; line: number }[], line: j + 1 };
    for (let k = j + 1; k < lines.length && lines[k].trim().startsWith('|'); k++) if (!/^\|[\s|:-]+\|$/.test(lines[k].trim())) t.rows.push({ cells: cells(lines[k]), line: k + 1 });
    out.push(t);
  });
  return out;
}

/** A glossary line next to its `Defined in`: one short line, the rest lives where it is decided (DEC-68). */
export const GLOSS_WORDS = 20;

/**
 * DEC-68: each datum lives in the item that decides it, the others link to it. What is written twice, by
 * where it sits and never by its wording, is a warning: a project written before still reads.
 */
function repeatedCheck(model: Spec, { spec }: Context) {
  const warnings: Finding[] = [];
  for (const prd of model.prds) {
    const d = model.documents.find((x) => x.path === prd.path);
    if (!d || posix.basename(prd.path) === 'README.md') continue;
    for (const t of tablesAfter(d.text, /^permissions$/i)) {
      if (/^action$/i.test(t.header[0] ?? '') && t.header.length > 1) warnings.push({ path: d.path, line: t.line, message: `its Permissions say who may do each action, as Roles & Permissions already does: name them under ## Actions, with no roles (DEC-68)` });
    }
  }
  for (const d of model.documents.filter((x) => x.path.startsWith(`${spec}/foundations/domain/`))) {
    for (const t of tablesAfter(d.text, /^transitions$/i)) {
      const by = t.header.findIndex((h) => /^by$/i.test(h));
      const row = by < 0 ? null : t.rows.find((r) => !none(r.cells[by] ?? ''));
      if (row) warnings.push({ path: d.path, line: row.line, message: `its Transitions say who fires each one (\`By\`): start \`When\` with what fires it, an action or an event, and drop \`By\`; who may do an action is in Roles & Permissions (DEC-68)` });
    }
  }
  const glossary = model.documents.find((x) => x.path === `${spec}/foundations/glossary.md`);
  for (const t of glossary ? tablesAfter(glossary.text, /.*/) : []) {
    const is = t.header.findIndex((h) => /^is$/i.test(h)), def = t.header.findIndex((h) => /^defined in$/i.test(h));
    if (is < 0 || def < 0) continue;
    for (const r of t.rows) {
      const words = plain(r.cells[is] ?? '').split(/\s+/).filter(Boolean).length;
      if (!none(r.cells[def] ?? '') && words > GLOSS_WORDS) warnings.push({ path: glossary!.path, line: r.line, message: `${plain(r.cells[0] ?? '')} has its own page and ${words} words here: leave one line of ${GLOSS_WORDS} at most (DEC-68)` });
    }
  }
  return { failures: [], warnings };
}

/** The key of a loose item that stays the same when only its line moves. */
export const looseKey = (l: Loose): string => `${l.view}|${l.kind}|${l.id}|${l.at}|${l.message}`;

/**
 * RULE-27, F3: a loose item fails when the change adds it (it is not among the base's) or touches it
 * (its file changed); the rest is pressure, like a document over budget that did not grow.
 * Without a base to compare with, every loose item is the change's.
 */
function looseCheck(model: Spec, { loose }: Context) {
  const failures: Finding[] = [], warnings: Finding[] = [];
  if (!loose) return { failures, warnings };
  const old = loose.base ? new Set(loose.base.map(looseKey)) : null;
  for (const l of loose.now) {
    // An item on another change branch (`feat/x:spec/…`) is that change's, never this one's.
    const other = /^[^:/][^:]*:/.test(l.at);
    const file = l.at.replace(/^[^:]+:/, '').split('#')[0];
    const item = { path: file, line: l.line, message: `${l.says === l.id ? `\`${l.id}\`` : `"${l.says}" (${l.id})`} ${l.message} · ${l.view}`, loose: l };
    const touched = !other && (!old || !old.has(looseKey(l)) || (loose.changed && loose.changed.has(file)));
    (touched ? failures : warnings).push(item);
  }
  return { failures, warnings };
}

function teamCheck(_model: Spec, { team }: Context) {
  return { failures: teamOf(team).problems.map((message) => ({ path: 'workspace.yaml', message })), warnings: [] };
}

function commitsCheck(_model: Spec, { commits }: Context) {
  const warnings: Finding[] = [];
  for (const c of commits || []) {
    if (!isCommitTitle(c.title)) warnings.push({ path: c.sha, message: `"${c.title}": a title is <type>(<module or area>): <what changed>, with a type of ${COMMIT_TYPES.join(', ')}; or DEV-nnn · request: <slug> (ARCH-06). git commit --amend, or git rebase to reword it` });
  }
  return { failures: [], warnings };
}

const RUN: Record<string, (model: Spec, ctx: Context) => { failures: Finding[]; warnings: Finding[] }> = { frontmatter: frontmatterCheck, links: linksCheck, size: sizeCheck, status: statusCheck, criteria: criteriaCheck, locked: lockedCheck, diagrams: diagramsCheck, screens: screensCheck, items: itemsCheck, business: businessCheck, 'use-cases': useCasesCheck, rules: rulesCheck, repeated: repeatedCheck, loose: looseCheck, team: teamCheck, commits: commitsCheck };

/**
 * Runs the checks on a model.
 *
 * @param opts.root     the working tree, for link targets that are not text files.
 * @param opts.spec     the spec's folder.
 * @param opts.budgets  workspace.yaml's `budgets`.
 * @param opts.before   path → its text at the commit to compare against, or null; for `size`.
 * @param opts.only     the checks to run; every one by default.
 * @param opts.team     for `team`: workspace.yaml's `team`, as parsed.
 * @param opts.inCode   for `items`: the keys of the items the code holds.
 * @param opts.commits  for `commits`: the commits the change adds, merges aside.
 * @param opts.loose    for `loose`: { now, base, changed }, the loose items of the working tree and of the
 *                      base (null when there is none), and the paths changed against it.
 */
export function runChecks(model: Spec, { root, spec = 'spec', budgets = {}, before = () => null, only = CHECKS, loose = null, tests = null, locked = null, team = null, commits = null, inCode = [] }: CheckOptions = {}): CheckResult[] {
  return only.map((name) => {
    if (!RUN[name]) throw new Error(`unknown check "${name}": ${CHECKS.join(', ')}`);
    return { name, ...RUN[name](model, { root: root as string, spec, budgets, before, loose, tests, locked, team, commits, inCode }) };
  });
}
