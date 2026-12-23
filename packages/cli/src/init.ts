// pedd init, its first slice (spec/modules/workspace/init.md): reads the folder, finds its components,
// installs from the template what it lacks, writes OpenPEDD's block in the agents' instructions, asks
// what the code does not say, and reports. It writes safely (modules/workspace, Writing safely): a dry
// run first if asked, only what is missing, a backup before the one file it may change, a manifest of
// what it wrote. The template is the copy this CLI carries (DEC-42).
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ITEMS } from '@openpedd/reader';
import { backup, stampOf } from './lib/backup.js';
import { PeddError } from './lib/errors.js';
import { gitOut } from './lib/git.js';
import { VERSION } from './lib/version.js';
import type { Member, ProductSignals, Recommended } from './team.js';
import { ANALYTICS_DEPS, guessLogin, proposeRoles, ROLES, recommendRoles, SCREEN_DEPS, teamOf, teamYaml, uncovered } from './team.js';

export class InitError extends PeddError {}

/** Asks a person one question, with the proposal they take by answering nothing. */
export type Ask = (question: string, proposal: string) => Promise<string>;

export interface InitOptions {
  root: string;
  yes?: boolean;
  dryRun?: boolean;
  allowDirty?: boolean;
  project?: string;
  language?: string;
  locales?: string[];
  /** The template's folder; the one this CLI carries by default. */
  template?: string;
  now?: Date;
}

export type Situation = 'new' | 'running' | 'openpedd' | 'split';
export interface Write {
  path: string;
  action: 'create' | 'change';
  before: string | null;
  after: string;
}
export interface NotRun {
  step: string;
  why: string;
}
export interface InitReport {
  situation: Situation;
  components: string[];
  workspace: string[];
  written: { path: string; action: 'create' | 'change' }[];
  kept: string[];
  gaps: string[];
  notRun: NotRun[];
  branch: string | null;
  /** The folder git runs hooks from, once init pointed it there (DEC-54); null when it did not. */
  hooks: string | null;
  next: 'map' | 'specify' | null;
  /** What the product has to define, by part and in order (FR-WSP-20). */
  define: { part: string; items: string[] }[];
  /** Who holds each role (FR-WSP-18), the roles the product needs (FR-WSP-17), and those nobody holds. */
  team: { members: Member[]; recommended: Recommended[]; uncovered: Recommended[] };
  dryRun: boolean;
  diff: string[];
}

const HERE = dirname(fileURLToPath(import.meta.url));
const MARK = /<!-- pedd -->[\s\S]*?<!-- \/pedd -->/;

/** The template this CLI carries: packaged next to dist/, or the repository's own in a checkout. */
export function templateDir(): string {
  const found = [resolve(HERE, '../template'), resolve(HERE, '../../../template')].find((d) => existsSync(join(d, 'workspace.yaml')));
  if (!found) throw new InitError('this pedd carries no template: reinstall @openpedd/cli', 3);
  return found;
}

const sha = (text: string | Buffer) => createHash('sha256').update(text).digest('hex');
const posix = (p: string) => p.split(sep).join('/');
function filesUnder(dir: string, base = dir, out: string[] = []): string[] {
  for (const n of readdirSync(dir).sort()) {
    const f = join(dir, n);
    if (statSync(f).isDirectory()) filesUnder(f, base, out);
    else out.push(posix(relative(base, f)));
  }
  return out;
}
const readJson = (path: string): Record<string, unknown> | null => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch {
    return null;
  }
};

// ---- what the folder is ----------------------------------------------------------------------

/** What a folder holds that makes it more than empty: anything but git, a README, a license and an ignore file. */
const CARRIED = /^(\.git|readme(\..*)?|license(\..*)?|\.gitignore|\.ds_store)$/i;

export function situationOf(root: string): Situation {
  if (existsSync(join(root, 'workspace.yaml'))) {
    const spec = /^paths:\s*\n\s+spec:\s*(\S+)/m.exec(readFileSync(join(root, 'workspace.yaml'), 'utf8'))?.[1] ?? 'spec';
    if (existsSync(join(root, spec))) return 'openpedd';
  }
  const entries = readdirSync(root).filter((n) => !CARRIED.test(n));
  if (!entries.length) return 'new';
  if (!existsSync(join(root, '.git'))) {
    const repos = entries.filter((n) => {
      const d = join(root, n);
      return statSync(d).isDirectory() && existsSync(join(d, '.git'));
    });
    if (repos.length >= 2) return 'split';
  }
  return 'running';
}

/** The packages of a workspace: pnpm-workspace.yaml, then package.json's workspaces (npm, Yarn). */
export function componentsOf(root: string): { components: string[]; from: string[] } {
  const from: string[] = [];
  let globs: string[] = [];
  const pnpm = join(root, 'pnpm-workspace.yaml');
  if (existsSync(pnpm)) {
    from.push('pnpm-workspace.yaml');
    let inPackages = false;
    for (const line of readFileSync(pnpm, 'utf8').split('\n')) {
      if (/^packages:/.test(line)) {
        inPackages = true;
        continue;
      }
      if (/^\S/.test(line)) inPackages = false;
      const g = inPackages && /^\s+-\s+['"]?([^'"#\s]+)/.exec(line);
      if (g) globs.push(g[1]);
    }
  }
  const pkg = readJson(join(root, 'package.json'));
  if (!globs.length && pkg?.workspaces) {
    const ws = pkg.workspaces as string[] | { packages?: string[] };
    globs = Array.isArray(ws) ? ws : (ws.packages ?? []);
    from.push('package.json workspaces');
  }
  if (existsSync(join(root, 'turbo.json'))) from.push('turbo.json');
  const found = new Set<string>();
  const hasPkg = (d: string) => existsSync(join(root, d, 'package.json'));
  const deep = (d: string): string[] =>
    existsSync(join(root, d))
      ? readdirSync(join(root, d))
          .filter((n) => n !== 'node_modules' && !n.startsWith('.') && statSync(join(root, d, n)).isDirectory())
          .flatMap((n) => [`${d}/${n}`, ...deep(`${d}/${n}`)])
      : [];
  for (const g of globs.filter((x) => !x.startsWith('!'))) {
    const clean = g.replace(/^\.\//, '').replace(/\/$/, '');
    const star = clean.indexOf('*');
    if (star < 0) {
      if (hasPkg(clean)) found.add(clean);
      continue;
    }
    const base = clean.slice(0, star).replace(/\/$/, '');
    const candidates = clean.includes('**')
      ? deep(base)
      : existsSync(join(root, base))
        ? readdirSync(join(root, base)).map((n) => `${base}/${n}`)
        : [];
    for (const c of candidates) if (hasPkg(c)) found.add(c);
  }
  if (!found.size && pkg) found.add('.');
  return { components: [...found].sort(), from };
}

const hasGit = (): boolean => gitOut(process.cwd(), ['--version']) !== null;

// ---- what it writes --------------------------------------------------------------------------

/** The pre-push hook that runs CI's checks before a push (DEC-54); git is pointed at its folder. */
export const HOOK = '.githooks/pre-push';

/** On a running product, the template's spec part (init.md, What it installs). */
const SPEC_PART = (p: string, specDir: string) =>
  p.startsWith(`${specDir}/`) ||
  p === 'workspace.yaml' ||
  ['scripts/check-links.ts', 'scripts/check-size.ts', 'scripts/lib.ts', '.github/workflows/pedd.yml', HOOK, '.gitattributes'].includes(p);

/** One Glossary column per locale after en: each table whose last column is en gets the others. */
export function glossaryColumns(text: string, locales: string[]): string {
  const extra = locales.filter((l) => l !== 'en');
  if (!extra.length) return text;
  let inTable = false,
    row = 0;
  return text
    .split('\n')
    .map((line) => {
      if (!line.startsWith('|')) {
        inTable = false;
        return line;
      }
      if (!inTable && /\|\s*en\s*\|\s*$/.test(line)) {
        inTable = true;
        row = 0;
      }
      if (!inTable) return line;
      row++;
      if (row === 1) return `${line} ${extra.join(' | ')} |`;
      if (row === 2) return `${line}${extra.map(() => '---|').join('')}`;
      return `${line}${extra.map(() => ' |').join('')}`;
    })
    .join('\n');
}

interface Answers {
  project: string;
  language: string;
  locales: string[];
  components: string[];
  command: string;
  testUser: string;
  base: string;
  /** `views.data-model` (ENT-16): the ORM and where it keeps the tables; null for a product with none. */
  schema: Tables | null;
  team?: Member[];
}
type Orm = 'drizzle' | 'prisma';
type Tables = { path: string; format: Orm; comments?: string };

/** workspace.yaml from the template's, with the answers in place and its comments kept. */
export function workspaceYaml(template: string, a: Answers, newProduct: boolean): string {
  let s = template.replaceAll('<project>', a.project);
  s = s.replace(/^language:\s*\S+/m, (m) => `language: ${a.language}`.padEnd(m.length));
  s = s.replace(/^locales:\s*\[[^\]]*\]/m, (m) => `locales: [${a.locales.join(', ')}]`.padEnd(m.length));
  s = s.replace(/^(\s+command:\s*)(.*?)(\s+#.*)?$/m, (_m, head: string, _old: string, comment?: string) => `${head}${a.command}${comment ?? ''}`);
  s = s.replace(/^(\s+test_user:\s*)\S+/m, (_m, head: string) => `${head}${a.testUser}`);
  s = s.replace(/^(branches:[\s\S]*?\n\s+base:\s*)\S+/m, (_m, head: string) => `${head}${a.base}`);
  if (a.schema) {
    const { path, format, comments } = a.schema;
    s = s.replace(
      /^views:\s*\{\}(\s+#.*)?$/m,
      (_m, comment?: string) =>
        `${`views:${comment ? `${' '.repeat(34)}${comment.trim()}` : ''}`}\n  data-model: { path: ${path}, format: ${format}${comments ? `, comments: ${comments}` : ''} }`,
    );
  }
  if (a.team?.length) {
    s = s.replace(/^team:\s*\{\}(\s+#.*)?$/m, (_m, comment?: string) => {
      const [head, ...rows] = teamYaml(a.team!).split('\n');
      return [`${head}${comment ? `${' '.repeat(Math.max(1, 40 - head.length))}${comment.trim()}` : ''}`, ...rows].join('\n');
    });
  }
  if (!newProduct) {
    s = s.replace(
      /^(components:[^\n]*\n)((?:\s+- \{[^\n]*\n)+)/m,
      (_m, head: string) => head + a.components.map((c) => `  - { path: ${c}, modules: [] }\n`).join(''),
    );
  }
  return s;
}

/** The text of a file the template gives, made the project's. */
function fromTemplate(path: string, text: string, a: Answers, newProduct: boolean): string {
  if (path === 'workspace.yaml') return workspaceYaml(text, a, newProduct);
  // The base the CI checks on each push, and the one Dependabot's pull requests go to (DEC-63).
  if (path === '.github/workflows/pedd.yml' || path === '.github/workflows/code-checks.yml')
    return text.replace(/^( +branches: \[)dev\]/m, (_m, head: string) => `${head}${a.base}]`);
  if (path === '.github/dependabot.yml') return text.replace(/(target-branch: )dev\b/g, (_m, head: string) => `${head}${a.base}`);
  if (path.endsWith('foundations/glossary.md')) return glossaryColumns(text, a.locales);
  if (/(^|\/)(package\.json|tsconfig\.json|eslint\.config\.(js|mjs))$/.test(path)) {
    let t = text.replaceAll('@project/', `@${a.project}/`);
    if (path === 'package.json') t = t.replace(/("name":\s*)"project(-spec)?"/, `$1"${a.project}"`);
    return t;
  }
  return text;
}

/** Lines of a change, as +/−, around what both have in common at the start and the end. */
export function diffLines(before: string | null, after: string): string[] {
  const a = before === null ? [] : before.split('\n'),
    b = after.split('\n');
  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let end = 0;
  while (end < a.length - start && end < b.length - start && a[a.length - 1 - end] === b[b.length - 1 - end]) end++;
  return [...a.slice(start, a.length - end).map((l) => `-${l}`), ...b.slice(start, b.length - end).map((l) => `+${l}`)];
}

const slug = (s: string) =>
  s
    .toLowerCase()
    .replace(/^@[^/]+\//, '')
    .replace(/[^a-z0-9-]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'project';

/** Where Prisma 8 writes the tables when nothing says another place. */
const PRISMA_8 = 'src/prisma/contract.json';

/**
 * Where a package's Prisma keeps the tables, from `prisma.config` first: the `contract.json` beside its contract from
 * Prisma 8, the `schema.prisma` or the folder of them before (DEC-72). Null when it says nothing.
 */
function prismaOf(dir: string): { path: string; comments?: string } | null {
  const clean = (p: string) => p.replace(/^\.\//, '').replace(/\/$/, '');
  const beside = (p: string) => (p.includes('/') ? p.slice(0, p.lastIndexOf('/') + 1) : '');
  const config = ['ts', 'mts', 'js', 'mjs'].map((ext) => join(dir, `prisma.config.${ext}`)).find((p) => existsSync(p));
  const text = config ? readFileSync(config, 'utf8') : '';
  // `contract: './a.prisma'`, `contract: { path: './a.prisma' }` or `contract: prisma7Schema('./a.prisma')`.
  const said = (key: string) => new RegExp(`\\b${key}["']?\\s*:\\s*(?:[\\w.]+\\(\\s*|\\{\\s*path\\s*:\\s*)?["'\`]([^"'\`$]+)["'\`]`).exec(text)?.[1];
  const contract = said('contract');
  if (contract) {
    const output = said('output');
    return { path: output?.endsWith('.json') ? clean(output) : `${output ? `${clean(output)}/` : beside(clean(contract))}contract.json` };
  }
  const old = readJson(join(dir, 'package.json')) as { prisma?: { schema?: string } } | null;
  const schema = said('schema') ?? old?.prisma?.schema;
  const path = schema ? clean(schema) : ['prisma/schema.prisma', 'schema.prisma', 'prisma/schema'].find((p) => existsSync(join(dir, p)));
  if (!path) return null;
  const migrations = clean(said('migrations') ?? '');
  const usual = `${path.endsWith('.prisma') ? beside(path) : `${path}/`}migrations`;
  return migrations && migrations !== usual ? { path, comments: migrations } : { path };
}

/** The ORM a running product uses and where it keeps the tables, from its dependencies and its config (FR-WSP-19). */
export function ormOf(root: string, components: string[]): Tables | null {
  const uses = (d: string, names: string[]) => {
    const p = readJson(join(root, d, 'package.json')) as { dependencies?: object; devDependencies?: object } | null;
    return names.some((n) => n in { ...p?.dependencies, ...p?.devDependencies });
  };
  const dirs = [...new Set([...components, '.'])];
  const at = (d: string, p: string) => (d === '.' ? p : `${d}/${p}`).replace(/\/\.\//g, '/').replace(/\/+$/, '');
  // Where its config is, first: several packages may use the tables and one keeps them.
  for (const d of dirs)
    for (const ext of ['ts', 'js', 'mjs', 'json']) {
      const f = join(root, d, `drizzle.config.${ext}`);
      if (!existsSync(f)) continue;
      const out = /\bout["']?\s*:\s*["'`]([^"'`$]+)["'`]/.exec(readFileSync(f, 'utf8'))?.[1];
      return { path: at(d, (out ?? 'drizzle').replace(/^\.\//, '')), format: 'drizzle' };
    }
  for (const d of dirs) {
    const found = prismaOf(join(root, d));
    if (found) return { path: at(d, found.path), format: 'prisma', ...(found.comments ? { comments: at(d, found.comments) } : {}) };
  }
  for (const d of dirs) if (uses(d, ['drizzle-orm'])) return { path: at(d, 'drizzle'), format: 'drizzle' };
  for (const d of dirs) if (uses(d, ['@prisma/orm-postgres'])) return { path: at(d, PRISMA_8), format: 'prisma' };
  for (const d of dirs) if (uses(d, ['prisma', '@prisma/client'])) return { path: at(d, 'prisma/schema.prisma'), format: 'prisma' };
  return null;
}

/** The migrations in SQL of a product with no ORM, the first folder found; null when it has none. */
export const sqlOf = (root: string, components: string[]): string | null =>
  ['.', ...components]
    .flatMap((d) => ['supabase/migrations', 'supabase/schemas', 'migrations', 'db/migrations'].map((p) => (d === '.' ? p : `${d}/${p}`)))
    .find((p) => existsSync(join(root, p)) && statSync(join(root, p)).isDirectory() && filesUnder(join(root, p)).some((f) => f.endsWith('.sql'))) ??
  null;

/** What the folder says about the product, for the roles it needs (FR-WSP-17). */
export function productSignals(root: string, components: string[], newProduct: boolean, locales: string[]): ProductSignals {
  const dirs = ['.', ...components];
  const deps = new Map<string, string>();
  for (const d of dirs) {
    const p = readJson(join(root, d, 'package.json')) as { dependencies?: Record<string, string>; devDependencies?: Record<string, string> } | null;
    for (const name of Object.keys({ ...(p?.dependencies ?? {}), ...(p?.devDependencies ?? {}) }))
      if (!deps.has(name)) deps.set(name, d === '.' ? 'package.json' : d);
  }
  const first = (names: string[]): string | null => {
    const n = names.find((x) => deps.has(x));
    return n ? `${deps.get(n)} uses ${n}` : null;
  };
  const storybook = [...deps.keys()].find((n) => n === 'storybook' || n.startsWith('@storybook/'));
  const ui = components.find((c) => /(^|\/)ui$/.test(c)) ?? (newProduct ? 'packages/ui' : null);
  const help = components.find((c) => /(^|\/)help$/.test(c)) ?? (newProduct ? 'apps/help' : null);
  const site = components.find((c) => /(^|\/)(landing|site|web|www|marketing)$/.test(c)) ?? (newProduct ? 'apps/landing' : null);
  return {
    screens: newProduct ? "the template's apps" : first(SCREEN_DEPS),
    catalog: storybook ? `${deps.get(storybook)} uses ${storybook}` : ui,
    words: locales.length > 1 ? `words in ${locales.length} locales` : help ? `a help center: ${help}` : null,
    analytics: first(ANALYTICS_DEPS),
    site,
  };
}

/** The people who committed in the last 180 days, most commits first; or the git user, in a new repo. */
function committers(root: string): string[] {
  const log = gitOut(root, ['log', '--since=180.days', '--format=%ae']);
  const count = new Map<string, number>();
  for (const e of (log ?? '')
    .split('\n')
    .map((x) => x.trim().toLowerCase())
    .filter(Boolean))
    count.set(e, (count.get(e) ?? 0) + 1);
  const people = [...count]
    .sort((a, b) => b[1] - a[1])
    .map(([e]) => e)
    .slice(0, 8);
  if (people.length) return people;
  const me = gitOut(root, ['config', 'user.email'])?.trim();
  return me ? [me] : [];
}

/**
 * Who holds each role (FR-WSP-18): each person who committed, their login and their roles, proposed;
 * then anyone else. Only with a person at the keyboard: --yes writes no one.
 */
async function askTeam(root: string, recommended: Recommended[], ask: Ask): Promise<Member[]> {
  const members: Member[] = [];
  const needs = (): string => {
    const open = uncovered(recommended, members).map((r) => r.role);
    return open.length ? ` Recommended and held by nobody yet: ${open.join(', ')}.` : '';
  };
  const rolesOf = async (login: string, proposal: string[]): Promise<string[]> => {
    let problem = '';
    for (let tries = 0; tries < 2; tries++) {
      const said = (await ask(`${problem}Roles of ${login}, comma-separated?${needs()} (ENT-24)`, proposal.join(', '))).trim() || proposal.join(', ');
      const roles = said
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
      const unknown = roles.filter((r) => !ROLES[r]);
      if (!unknown.length && roles.length) return roles;
      problem = `${unknown.join(', ') || 'No role'}: not a role; the roles are ${Object.keys(ROLES).join(', ')}. `;
    }
    return proposal;
  };
  const people = committers(root);
  for (const [i, email] of people.entries()) {
    const login = (await ask(`GitHub login of ${email}? (- to leave them out)`, guessLogin(email))).trim() || guessLogin(email);
    if (login === '-') continue;
    members.push({ login, email, roles: await rolesOf(login, proposeRoles(i, people.length)) });
  }
  for (let more = 0; more < 10; more++) {
    const said = (await ask('Someone else on the team? Their GitHub login and git email, as login:email, or empty', '')).trim();
    if (!said) break;
    const [login, email] = said.split(':').map((x) => x.trim());
    if (!login || members.some((m) => m.login === login)) break;
    members.push({ login, email: email || null, roles: await rolesOf(login, proposeRoles(members.length, members.length + 1)) });
  }
  return teamOf(Object.fromEntries(members.map((m) => [m.login, { email: m.email, roles: m.roles }]))).members;
}

// ---- the command -----------------------------------------------------------------------------

export async function init(opts: InitOptions, ask: Ask | null): Promise<InitReport> {
  const root = resolve(opts.root);
  const tpl = opts.template ?? templateDir();
  const report: InitReport = {
    situation: situationOf(root),
    components: [],
    workspace: [],
    written: [],
    kept: [],
    gaps: [],
    notRun: [],
    branch: null,
    hooks: null,
    next: null,
    define: [],
    team: { members: [], recommended: [], uncovered: [] },
    dryRun: Boolean(opts.dryRun),
    diff: [],
  };
  const prompt: Ask = async (q, proposal) => (opts.yes || !ask ? proposal : (await ask(q, proposal)).trim() || proposal);

  if (report.situation === 'split')
    throw new InitError(
      'this folder holds several repos and is not one: `split` is not supported yet. Run pedd init inside the repo that will hold the spec',
      3,
    );
  if (report.situation === 'openpedd') {
    report.notRun.push(
      { step: 'doctor', why: 'not built yet: it lists what each stage lacks against the baseline' },
      { step: 'update', why: "not built yet: it brings the framework's files to this CLI's version, from .pedd/manifest.json" },
    );
    return report;
  }
  const newProduct = report.situation === 'new';

  // Uncommitted changes: warn and ask; with --yes, stop unless --allow-dirty (FR-WSP-10).
  if (!hasGit()) report.notRun.push({ step: 'uncommitted changes', why: 'git is not installed' });
  else if (gitOut(root, ['rev-parse', '--is-inside-work-tree'])?.trim() !== 'true')
    report.notRun.push({ step: 'uncommitted changes', why: 'not a git repo' });
  else {
    const dirty = (gitOut(root, ['status', '--porcelain']) ?? '')
      .split('\n')
      .filter(Boolean)
      .map((l) => l.slice(3));
    if (dirty.length && !opts.allowDirty) {
      const list = dirty.slice(0, 10).join(', ') + (dirty.length > 10 ? ', …' : '');
      if (opts.yes || !ask)
        throw new InitError(`uncommitted changes in ${list}: commit them first, so what init writes is reviewed apart, or pass --allow-dirty`);
      if (!/^y/i.test(await ask(`There are uncommitted changes (${list}). What init writes would mix with them. Go on?`, 'no')))
        throw new InitError('stopped: commit the changes first, then run pedd init again');
    }
  }

  // The answers: flags first, then the detected values, confirmed by the person (FR-WSP-02, FR-WSP-07).
  const pkg = readJson(join(root, 'package.json'));
  const detected = newProduct ? { components: [], from: [] } : componentsOf(root);
  report.workspace = detected.from;
  const project = slug(
    opts.project ?? (await prompt("The project's name, used as the repo prefix and the package scope?", slug(String(pkg?.name ?? basename(root))))),
  );
  const language = opts.language ?? (await prompt("The language of the spec's prose (en, es, …)?", 'en'));
  const otherLocales =
    opts.locales ??
    (await prompt("The product's other locales, after en (comma-separated)?", language === 'en' ? '' : language))
      .split(',')
      .map((x) => x.trim())
      .filter(Boolean);
  const locales = ['en', ...otherLocales.filter((l) => l !== 'en')];
  let components = detected.components;
  if (!newProduct) {
    const said = await prompt(`The components found (${components.join(', ') || 'none'}). Right? Yes, or the paths, comma-separated`, 'yes');
    if (!/^y(es)?$/i.test(said))
      components = said
        .split(',')
        .map((x) => x.trim())
        .filter(Boolean);
  }
  const lock =
    existsSync(join(root, 'pnpm-lock.yaml')) || existsSync(join(root, 'pnpm-workspace.yaml'))
      ? 'pnpm'
      : existsSync(join(root, 'yarn.lock'))
        ? 'yarn'
        : existsSync(join(root, 'package-lock.json'))
          ? 'npm run'
          : 'pnpm';
  const scripts = (pkg?.scripts ?? {}) as Record<string, string>;
  const command = await prompt(
    'How do you run it locally?',
    newProduct || scripts.dev ? `${lock} dev` : scripts.start ? `${lock} start` : `${lock} dev`,
  );
  let testUser = await prompt('The name of the environment variable that holds the test user (the name, never its value)?', 'E2E_TEST_USER');
  if (!/^[A-Z_][A-Z0-9_]*$/.test(testUser)) {
    if (opts.yes || !ask) testUser = 'E2E_TEST_USER';
    else
      testUser = await ask(
        "That is not a variable's name. Write the name only, in capitals (E2E_TEST_USER): never the user or its password",
        'E2E_TEST_USER',
      );
    if (!/^[A-Z_][A-Z0-9_]*$/.test(testUser)) testUser = 'E2E_TEST_USER';
  }
  const base = await prompt('Which is the base branch, where finished changes land?', 'dev');
  // The ORM, always one when the product keeps data (DEC-68): where OpenPEDD reads the tables from (FR-WSP-19).
  const found = newProduct ? null : ormOf(root, components);
  const said = (
    await prompt(
      `Which ORM holds the tables: drizzle, prisma, or none when the product keeps no data?${found ? ` Found: ${found.format}, in ${found.path}` : ''}`,
      newProduct ? 'drizzle' : (found?.format ?? 'none'),
    )
  ).toLowerCase();
  const orm = /^(drizzle|prisma)$/.exec(said)?.[0] as Orm | undefined;
  const schema = !orm
    ? said === 'none'
      ? null
      : found
    : found?.format === orm
      ? found
      : { path: orm === 'prisma' ? `packages/db/${PRISMA_8}` : 'packages/db/drizzle', format: orm };
  const inSql = !newProduct && !schema ? sqlOf(root, components) : null;
  if (inSql)
    report.gaps.push(
      `the tables are in SQL (${inSql}) with no ORM: move them to Drizzle (ARCH-33), so they are read and compared with the entities; until then they are not comparable`,
    );
  // The team: the roles the product needs, recommended; who holds each, asked (FR-WSP-17, FR-WSP-18).
  const recommended = recommendRoles(productSignals(root, newProduct ? [] : components, newProduct, locales));
  const writesWorkspace = !existsSync(join(root, 'workspace.yaml'));
  const team = writesWorkspace && !opts.yes && ask ? await askTeam(root, recommended, ask) : [];
  report.team = { members: team, recommended, uncovered: uncovered(recommended, team) };
  if (writesWorkspace && !team.length)
    report.notRun.push({
      step: 'who holds each role',
      why:
        opts.yes || !ask
          ? 'asked only with a person at the keyboard: add them to workspace.yaml team (modules/workspace/team.md)'
          : 'nobody was named: add them to workspace.yaml team',
    });
  const answers: Answers = { project, language, locales, components, command, testUser, base, schema, team };
  report.components = newProduct ? [] : components;
  report.branch = base;

  // The files: what the folder lacks, as init.md says for its situation (FR-WSP-04).
  const specDir = 'spec';
  const writes: Write[] = [];
  for (const source of filesUnder(tpl)) {
    // A packed template carries each .gitignore as gitignore: npm and pnpm never pack the dotfile.
    const path = source.replace(/(^|\/)gitignore$/, '$1.gitignore');
    if (['AGENTS.md', 'CLAUDE.md'].includes(path)) continue;
    if (!newProduct && !SPEC_PART(path, specDir)) continue;
    const target = join(root, path);
    if (existsSync(target)) {
      report.kept.push(path);
      continue;
    }
    // The template holds text only: guides, configs and scripts.
    writes.push({ path, action: 'create', before: null, after: fromTemplate(path, readFileSync(join(tpl, source), 'utf8'), answers, newProduct) });
  }

  // OpenPEDD's block in the agents' instructions, between its markers (FR-WSP-06).
  const tplAgents = readFileSync(join(tpl, 'AGENTS.md'), 'utf8');
  const block = MARK.exec(tplAgents)?.[0];
  if (!block) throw new InitError("the template's AGENTS.md has no <!-- pedd --> block", 3);
  const agentsFile = ['AGENTS.md', 'CLAUDE.md'].find((f) => existsSync(join(root, f)));
  if (!agentsFile) {
    writes.push({ path: 'AGENTS.md', action: 'create', before: null, after: tplAgents });
    writes.push({ path: 'CLAUDE.md', action: 'create', before: null, after: readFileSync(join(tpl, 'CLAUDE.md'), 'utf8') });
  } else {
    const before = readFileSync(join(root, agentsFile), 'utf8');
    const after = MARK.test(before) ? before.replace(MARK, block) : `${before.replace(/\n*$/, '\n')}\n${block}\n`;
    if (after !== before) writes.push({ path: agentsFile, action: 'change', before, after });
    else report.kept.push(agentsFile);
  }

  // The tooling a running product lacks is a recommended gap, never installed here (baseline).
  if (!newProduct) {
    for (const [file, what] of [
      ['pnpm-workspace.yaml', 'pnpm'],
      ['turbo.json', 'Turborepo'],
    ] as const)
      if (!existsSync(join(root, file)))
        report.gaps.push(`${what} (${file}): the monorepo's tooling is recommended for an adopted product (ARCH-03, The tooling)`);
    if (!/hooksPath/.test(String(scripts.prepare ?? '')))
      report.gaps.push(
        `package.json has no "prepare" that points git at .githooks: add it, so whoever clones the repo runs CI's checks before each push (DEC-54)`,
      );
    if (!scripts.check)
      report.gaps.push('package.json has no "check" script: add "check": "node scripts/check-links.ts && node scripts/check-size.ts"');
  }
  report.notRun.push(
    { step: 'repos (step 3)', why: 'a later slice: creating or connecting the repos with the GitHub CLI' },
    { step: 'stack (step 6)', why: 'a later slice: .pedd/stack.json, shared with doctor' },
    { step: 'tools of each stage (step 8)', why: 'a later slice' },
    { step: 'skills, judges and MCP (step 9)', why: 'a later slice: pedd install, for skills and agents, is on its way in its own change' },
  );
  report.next = newProduct ? 'specify' : 'map';
  report.define = (['Business', 'Domain', 'Product', 'Architecture'] as const).map((part) => ({
    part,
    items: ITEMS.filter((i) => i.part === part && !i.record).map((i) => i.name),
  }));

  // Write, or show what would be written (FR-WSP-08, FR-WSP-09, FR-WSP-12).
  report.written = writes.map((w) => ({ path: w.path, action: w.action }));
  if (opts.dryRun) {
    for (const w of writes) report.diff.push(`${w.action} ${w.path}`, ...diffLines(w.before, w.after));
    return report;
  }
  if (!writes.length) return report;
  const stamp = stampOf(opts.now ?? new Date());
  for (const w of writes) {
    const target = join(root, w.path);
    if (w.action === 'change') backup(root, w.path, stamp);
    mkdirSync(dirname(target), { recursive: true });
    writeFileSync(target, w.after, w.path.startsWith('.githooks/') ? { mode: 0o755 } : undefined);
  }
  // Git runs the pre-push hook from .githooks, unless the project already set a hooks folder of its own.
  if (existsSync(join(root, HOOK)) && hasGit() && gitOut(root, ['rev-parse', '--is-inside-work-tree'])?.trim() === 'true') {
    const set = gitOut(root, ['config', '--get', 'core.hooksPath'])?.trim();
    if (!set) {
      gitOut(root, ['config', 'core.hooksPath', '.githooks']);
      report.hooks = '.githooks';
    } else if (set === '.githooks') report.hooks = set;
    else report.gaps.push(`git runs hooks from ${set}: call .githooks/pre-push from there, so CI's checks run before each push`);
  }
  const manifestPath = join(root, '.pedd', 'manifest.json');
  const manifest = (readJson(manifestPath) ?? {}) as { template?: string; files?: Record<string, string> };
  const files = { ...(manifest.files ?? {}) };
  for (const w of writes) files[w.path] = sha(readFileSync(join(root, w.path)));
  mkdirSync(dirname(manifestPath), { recursive: true });
  writeFileSync(
    manifestPath,
    JSON.stringify({ template: VERSION, files: Object.fromEntries(Object.entries(files).sort(([x], [y]) => x.localeCompare(y))) }, null, 2) + '\n',
  );
  return report;
}

/**
 * The commands that protect the base on GitHub (ARCH-06, protecting the base; DEC-55): classic branch
 * rules otherwise, since rulesets need a public repo on the Free plan (DEC-56). Both hold the same rules.
 * Printed, never run: what touches the remote is reviewed first (DEC-63). Until the pipeline counts
 * `/approve` (FR-WSP-16), GitHub asks one approval, dismissed on each push; none for a team of one, who
 * cannot approve their own PR.
 */
export function protectionCommands(base: string, people = 1): { ruleset: string; classic: string; settings: string } {
  const approvals = people > 1 ? 1 : 0;
  const checks = ['Branch check', 'Spec checks'];
  const ruleset = {
    name: `${base} (ARCH-06)`,
    target: 'branch',
    enforcement: 'active',
    bypass_actors: [],
    conditions: { ref_name: { include: [`refs/heads/${base}`], exclude: [] } },
    rules: [
      { type: 'deletion' },
      { type: 'non_fast_forward' },
      {
        type: 'pull_request',
        parameters: {
          required_approving_review_count: approvals,
          dismiss_stale_reviews_on_push: true,
          require_code_owner_review: false,
          require_last_push_approval: false,
          required_review_thread_resolution: false,
          allowed_merge_methods: ['merge'],
        },
      },
      {
        type: 'required_status_checks',
        parameters: { strict_required_status_checks_policy: false, required_status_checks: checks.map((context) => ({ context })) },
      },
    ],
  };
  const classic = {
    required_status_checks: { strict: false, contexts: checks },
    enforce_admins: true,
    required_pull_request_reviews: { required_approving_review_count: approvals, dismiss_stale_reviews: true },
    restrictions: null,
    required_linear_history: false,
    allow_force_pushes: false,
    allow_deletions: false,
  };
  return {
    ruleset: `echo '${JSON.stringify(ruleset)}' | gh api -X POST repos/{owner}/{repo}/rulesets --input -`,
    classic: `echo '${JSON.stringify(classic)}' | gh api -X PUT repos/{owner}/{repo}/branches/${base}/protection --input -`,
    settings:
      'gh api -X PATCH repos/{owner}/{repo} -F allow_merge_commit=true -F allow_squash_merge=false -F allow_rebase_merge=false -F delete_branch_on_merge=true',
  };
}

/** The commands that commit what init wrote and put the base on the remote. Printed, never run (DEC-63). */
export const commitCommands = (base: string): string[] => [
  `git switch ${base} || git switch -c ${base}`,
  'git add -A',
  'git commit -m "chore(spec): start the project with OpenPEDD"',
  `git push -u origin ${base}`,
];

/** The report, as a person reads it (FR-WSP-13). */
export function reportText(r: InitReport): string[] {
  const says = {
    new: 'An empty folder: a new product.',
    running: 'Code already here: a running product.',
    openpedd: 'This folder is already on OpenPEDD.',
    split: '',
  }[r.situation];
  const out = [says];
  if (r.situation === 'openpedd') {
    out.push('Nothing written.', '', 'Not run:', ...r.notRun.map((n) => `  · ${n.step}: ${n.why}`));
    return out;
  }
  if (r.components.length) out.push(`Components (from ${r.workspace.join(', ') || 'package.json'}): ${r.components.join(', ')}`);
  if (r.dryRun) out.push('', 'Dry run: nothing written. It would:', ...r.diff);
  else if (!r.written.length) out.push('', 'Nothing to write: every file is there.');
  else {
    // Grouped by its top folder: 36 paths on one line are read by nobody.
    const groups = new Map<string, string[]>();
    for (const w of r.written) {
      const top = w.path.includes('/') ? `${w.path.split('/')[0]}/` : w.path;
      groups.set(top, [...(groups.get(top) ?? []), `${w.action === 'change' ? 'changed' : 'created'} ${w.path}`]);
    }
    out.push(
      '',
      `Written (${r.written.length}):`,
      ...[...groups].map(([top, ws]) => (ws.length === 1 ? `  · ${ws[0]}` : `  · ${top}: ${ws.length} files`)),
    );
  }
  if (r.kept.length) out.push(`Kept as they are (${r.kept.length}): ${r.kept.slice(0, 12).join(', ')}${r.kept.length > 12 ? ', …' : ''}`);
  if (r.gaps.length) out.push('', 'What it lacks, to plan:', ...r.gaps.map((g) => `  · ${g}`));
  if (r.hooks) out.push('', `Before each push, git runs CI's checks (${r.hooks}/pre-push).`);
  if (r.team.recommended.length) {
    out.push('', 'The team (ENT-24):');
    for (const m of r.team.members) out.push(`  · ${m.login}: ${m.roles.join(', ')}`);
    if (r.team.uncovered.length) {
      const covers = r.team.members.some((m) => m.roles.includes('product-engineer'));
      out.push(
        `  Recommended for this product and held by nobody${covers ? ' (the product engineer covers them meanwhile)' : ''}:`,
        ...r.team.uncovered.map((u) => `    · ${u.role}: ${u.why}`),
      );
    }
  }
  out.push('', 'Not run:', ...r.notRun.map((n) => `  · ${n.step}: ${n.why}`));
  out.push('', `The spec belongs on ${r.branch}. Review what init wrote, then run:`, ...commitCommands(r.branch ?? 'dev').map((c) => `    ${c}`));
  if (r.branch) {
    const people = r.team.members.length;
    out.push(
      '',
      `Then protect ${r.branch} on GitHub (ARCH-06): a PR to merge, the pedd checks required, ${people > 1 ? 'one approval, asked again on each push' : 'no approval (a team of one cannot approve its own PR)'}, no force push or deletion, merge commits only, head branches deleted on merge. Not run; review and run:`,
    );
    const c = protectionCommands(r.branch, people);
    out.push(
      '  If the repository is public, or its plan allows rulesets (DEC-56), a ruleset:',
      `    ${c.ruleset}`,
      '  Otherwise, the classic branch rules:',
      `    ${c.classic}`,
      '  And in either case, the merge method and the head branches:',
      `    ${c.settings}`,
    );
  }
  if (r.define.length) {
    out.push('', `What to define (${r.define.flatMap((d) => d.items).length} items, in this order; Architecture last, knowing the rest):`);
    for (const d of r.define) out.push(`  ☐ ${d.part}: ${d.items.join(' · ')}`);
    out.push('  pedd status says what is missing and the next step, at any moment.', '');
  }
  out.push(`Next step: ${r.next === 'map' ? '/specify --map, to read the code into the spec' : '/specify, to define the product'}.`);
  return out;
}
