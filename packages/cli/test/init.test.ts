// pedd init (spec/modules/workspace/init.md): the five fixtures of the first slice, and every
// criterion of FR-WSP-01 to FR-WSP-13 and NFR-WSP-01.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative, sep } from 'node:path';
import { readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { main } from '../dist/cli.js';
import { init as initFolder } from '../dist/init.js';
import { readWorkspace } from '../dist/workspace.js';
import { sh, write } from './helpers.ts';

type Run = { code: number; out: string; err: string; asked: string[] };

/** pedd init in a folder, with the answers a person would type, by the start of each question. */
async function init(dir: string, args: string[] = [], answers: Record<string, string> = {}): Promise<Run> {
  const out: string[] = [], err: string[] = [], asked: string[] = [];
  const ask = async (question: string, proposal: string) => {
    asked.push(question);
    const key = Object.keys(answers).find((k) => question.toLowerCase().includes(k.toLowerCase()));
    return key ? answers[key] : proposal;
  };
  const code = await main(['init', ...args], { cwd: dir, out: (s) => out.push(s), err: (s) => err.push(s), ask });
  return { code, out: out.join('\n'), err: err.join('\n'), asked };
}

const folder = (files: Record<string, string> = {}) => { const d = mkdtempSync(join(tmpdir(), 'pedd-init-')); write(d, files); return d; };
const read = (dir: string, p: string) => readFileSync(join(dir, p), 'utf8');

/** Every file under a folder, with the hash of its bytes: two snapshots equal means nothing changed. */
function snapshot(dir: string): Record<string, string> {
  const out: Record<string, string> = {};
  const walk = (d: string) => {
    for (const n of readdirSync(d)) {
      if (n === '.git') continue;
      const f = join(d, n);
      if (statSync(f).isDirectory()) walk(f);
      else out[relative(dir, f).split(sep).join('/')] = createHash('sha256').update(readFileSync(f)).digest('hex');
    }
  };
  walk(dir);
  return out;
}

/** The acceptance every fixture shares: pedd check passes, the reader finds no problems, paths.spec is set. */
async function accepted(dir: string) {
  const out: string[] = [];
  const code = await main(['check', '--root', dir], { cwd: dir, out: (s) => out.push(s), err: (s) => out.push(s) });
  assert.equal(code, 0, `pedd check:\n${out.join('\n')}`);
  const ws = readWorkspace(dir);
  assert.ok(ws.found, 'workspace.yaml');
  assert.equal((ws.data as { paths?: { spec?: string } }).paths?.spec, 'spec');
  const model = readSpec(readFiles(dir), { root: ws.spec });
  assert.deepEqual(model.problems, []);
}

const turboApp = () => folder({
  'package.json': JSON.stringify({ name: 'shop', private: true, packageManager: 'pnpm@12.25.1', scripts: { dev: 'turbo run dev' }, devDependencies: { turbo: '^2.11.13' } }, null, 2) + '\n',
  'pnpm-workspace.yaml': 'packages:\n  - apps/*\n  - packages/*\n',
  'pnpm-lock.yaml': "lockfileVersion: '9.0'\n",
  'turbo.json': '{ "tasks": { "dev": { "cache": false, "persistent": true } } }\n',
  'apps/web/package.json': '{ "name": "@shop/web", "private": true }\n',
  'apps/web/app/page.tsx': 'export default function Page() { return null; }\n',
  'packages/ui/package.json': '{ "name": "@shop/ui", "private": true }\n',
  'CLAUDE.md': '# Shop\n\nRun `pnpm dev`. Never edit generated files.\n',
});

// ---- Fixture 1: an empty folder --------------------------------------------------------------

test('fixture 1, an empty folder: a new product with the whole template (FR-WSP-01.AC1, FR-WSP-04.AC1, FR-WSP-06.AC2, FR-WSP-12.AC1)', async () => {
  const dir = folder();
  const r = await init(dir, ['--yes', '--project', 'acme']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /new product/i);
  for (const p of ['spec/README.md', 'workspace.yaml', 'AGENTS.md', 'CLAUDE.md', 'scripts/check-links.mjs', '.github/workflows/pedd.yml']) assert.ok(existsSync(join(dir, p)), p);
  assert.match(read(dir, 'workspace.yaml'), /^project: acme\b/m);
  assert.match(read(dir, 'AGENTS.md'), /<!-- pedd -->[\s\S]*<!-- \/pedd -->/);
  assert.equal(read(dir, 'CLAUDE.md').trim(), '@AGENTS.md');
  const scoped = Object.keys(snapshot(dir)).filter((p) => p.endsWith('package.json')).map((p) => read(dir, p)).join('\n');
  assert.doesNotMatch(scoped, /@project\//, 'the package scope is the project\'s');
  const manifest = JSON.parse(read(dir, '.pedd/manifest.json'));
  assert.match(manifest.template, /\d+\.\d+\.\d+/);
  assert.equal(manifest.files['workspace.yaml'], createHash('sha256').update(readFileSync(join(dir, 'workspace.yaml'))).digest('hex'));
  await accepted(dir);
});

test('the prose in Spanish: locales en and es, a Glossary column for each (FR-WSP-05.AC1, FR-WSP-11.AC1)', async () => {
  const dir = folder();
  const r = await init(dir, ['--yes', '--json', '--project', 'acme', '--language', 'es']);
  assert.equal(r.code, 0, r.err);
  const report = JSON.parse(r.out);
  assert.equal(report.situation, 'new');
  assert.ok(report.written.length > 10);
  assert.ok(Array.isArray(report.notRun));
  const yaml = read(dir, 'workspace.yaml');
  assert.match(yaml, /^language: es\b/m);
  assert.match(yaml, /^locales: \[en, es\]/m);
  assert.match(yaml, /^paths:\n {2}spec: spec\b/m);
  for (const line of read(dir, 'spec/foundations/glossary.md').split('\n').filter((l) => /^\|.*\| en \|$/.test(l.trim()))) assert.fail(`a table with en and no es: ${line}`);
  assert.match(read(dir, 'spec/foundations/glossary.md'), /\| en \| es \|/);
  await accepted(dir);
});

test('the questions: how it runs, the test user\'s variable, the base branch (FR-WSP-07.AC1)', async () => {
  const dir = folder();
  const r = await init(dir, ['--project', 'acme'], { 'run it locally': 'pnpm dev', 'test user': 'E2E_ADMIN', 'base branch': 'main', 'other locales': '' });
  assert.equal(r.code, 0, r.err);
  assert.ok(r.asked.length >= 3, r.asked.join(' | '));
  const yaml = read(dir, 'workspace.yaml');
  assert.match(yaml, /^ {2}command: pnpm dev\b/m);
  assert.match(yaml, /^ {2}test_user: E2E_ADMIN\b/m);
  assert.match(yaml, /^ {2}base: main\b/m);
});

// ---- Fixture 2: a pnpm and Turborepo app with its own CLAUDE.md ------------------------------

test('fixture 2, a pnpm and Turborepo app: its components, its files kept, the block in its CLAUDE.md (FR-WSP-01.AC2, FR-WSP-02.AC1, FR-WSP-04.AC2, FR-WSP-06.AC1, FR-WSP-13.AC1)', async () => {
  const dir = turboApp();
  const before = snapshot(dir);
  const r = await init(dir, ['--yes']);
  assert.equal(r.code, 0, r.err);
  assert.match(r.out, /running product/i);
  const after = snapshot(dir);
  for (const p of ['package.json', 'pnpm-workspace.yaml', 'pnpm-lock.yaml', 'turbo.json', 'apps/web/package.json', 'packages/ui/package.json', 'apps/web/app/page.tsx']) assert.equal(after[p], before[p], `${p} unchanged`);
  for (const p of ['packages/typescript-config/package.json', 'apps/app/.gitkeep', 'packages/eslint-config/package.json']) assert.ok(!existsSync(join(dir, p)), `${p}: the monorepo's tooling is not installed on a running product`);
  const yaml = read(dir, 'workspace.yaml');
  assert.match(yaml, /path: apps\/web/);
  assert.match(yaml, /path: packages\/ui/);
  assert.match(yaml, /^project: shop\b/m);
  const claude = read(dir, 'CLAUDE.md');
  assert.ok(claude.startsWith('# Shop\n\nRun `pnpm dev`. Never edit generated files.\n'), 'its own text, as it was');
  assert.match(claude, /<!-- pedd -->[\s\S]*<!-- \/pedd -->/);
  assert.ok(!existsSync(join(dir, 'AGENTS.md')), 'only CLAUDE.md existed: the block goes there');
  assert.match(r.out, /next step[\s\S]*map/i);
  assert.match(r.out, /not run/i);
  await accepted(dir);
});

// ---- Fixture 5: a second run on fixture 2 ----------------------------------------------------

test('fixture 5, a second run on fixture 2 changes nothing, byte for byte (FR-WSP-09.AC2)', async () => {
  const dir = turboApp();
  assert.equal((await init(dir, ['--yes'])).code, 0);
  const first = snapshot(dir);
  const r = await init(dir, ['--yes']);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(snapshot(dir), first);
});

test('an old block is backed up before it is replaced, inside the markers only (FR-WSP-09.AC1)', async () => {
  const dir = folder({ 'CLAUDE.md': '# Mine\n\n<!-- pedd -->\nan old block\n<!-- /pedd -->\n\nAfter.\n', 'package.json': '{ "name": "mine" }\n' });
  const r = await init(dir, ['--yes']);
  assert.equal(r.code, 0, r.err);
  const claude = read(dir, 'CLAUDE.md');
  assert.ok(claude.startsWith('# Mine\n\n<!-- pedd -->\n') && claude.endsWith('<!-- /pedd -->\n\nAfter.\n'), claude.slice(0, 80));
  assert.doesNotMatch(claude, /an old block/);
  const backups = readdirSync(join(dir, '.pedd', 'backups'));
  assert.equal(backups.length, 1);
  assert.match(read(dir, `.pedd/backups/${backups[0]}/CLAUDE.md`), /an old block/);
});

// ---- Fixture 3: a running repo with its docs in openspec/ ------------------------------------

test('fixture 3, docs in openspec/: kept where they are, and spec/ new (FR-WSP-04.AC3, FR-WSP-02.AC2)', async () => {
  const dir = folder({
    'package.json': JSON.stringify({ name: 'billing', workspaces: ['services/*'] }, null, 2) + '\n',
    'services/api/package.json': '{ "name": "api" }\n',
    'services/api/index.js': 'export {};\n',
    'openspec/project.md': '# Billing\n',
    'openspec/specs/invoices/spec.md': '# Invoices\n\n### Requirement: Send\n',
  });
  const before = snapshot(dir);
  const r = await init(dir, ['--yes']);
  assert.equal(r.code, 0, r.err);
  const after = snapshot(dir);
  for (const p of Object.keys(before)) assert.equal(after[p], before[p], `${p} unchanged`);
  assert.ok(existsSync(join(dir, 'spec/README.md')));
  assert.match(read(dir, 'workspace.yaml'), /path: services\/api/);
  await accepted(dir);
});

test('--dry-run prints every file and its difference, and writes nothing (FR-WSP-08.AC1)', async () => {
  const dir = turboApp();
  const before = snapshot(dir);
  const r = await init(dir, ['--yes', '--dry-run']);
  assert.equal(r.code, 0, r.err);
  assert.deepEqual(snapshot(dir), before);
  assert.match(r.out, /create workspace\.yaml/);
  assert.match(r.out, /change CLAUDE\.md/);
  assert.match(r.out, /^\+.*<!-- pedd -->/m);
});

// ---- Fixture 4: a folder already on OpenPEDD -------------------------------------------------

test('fixture 4, already on OpenPEDD: says so, writes nothing, doctor and update not run (FR-WSP-01.AC3)', async () => {
  const dir = folder();
  assert.equal((await init(dir, ['--yes', '--project', 'acme'])).code, 0);
  const before = snapshot(dir);
  const r = await init(dir, ['--yes', '--json']);
  assert.equal(r.code, 0, r.err);
  const report = JSON.parse(r.out);
  assert.equal(report.situation, 'openpedd');
  assert.deepEqual(report.written, []);
  assert.deepEqual(report.notRun.map((n: { step: string }) => n.step).sort(), ['doctor', 'update']);
  assert.deepEqual(snapshot(dir), before);
  await accepted(dir);
});

// ---- Several repos, uncommitted changes, no git ----------------------------------------------

test('several repos and none of its own: split is not supported yet, nothing written (FR-WSP-03.AC1)', async () => {
  const dir = folder();
  for (const r of ['api', 'web']) { mkdirSync(join(dir, r)); execFileSync('git', ['init', '--quiet', join(dir, r)]); write(join(dir, r), { 'package.json': '{}\n' }); }
  const before = snapshot(dir);
  const r = await init(dir, ['--yes']);
  assert.notEqual(r.code, 0);
  assert.match(r.err, /split/);
  assert.deepEqual(snapshot(dir), before);
});

test('uncommitted changes: with --yes it stops, with --allow-dirty it goes on (FR-WSP-10.AC1)', async () => {
  const dir = turboApp();
  execFileSync('git', ['init', '--quiet', '--initial-branch=main', dir]);
  sh(dir, 'add', '-A'); sh(dir, 'commit', '--quiet', '-m', 'app');
  write(dir, { 'apps/web/app/page.tsx': 'export default function Page() { return 1; }\n' });
  const before = snapshot(dir);
  const stopped = await init(dir, ['--yes']);
  assert.notEqual(stopped.code, 0);
  assert.match(stopped.err, /uncommitted[\s\S]*apps\/web\/app\/page\.tsx/);
  assert.deepEqual(snapshot(dir), before);
  const r = await init(dir, ['--yes', '--allow-dirty']);
  assert.equal(r.code, 0, r.err);
  assert.ok(existsSync(join(dir, 'workspace.yaml')));
});

test('a folder that is not a git repo: init finishes, and says the check for uncommitted changes did not run (NFR-WSP-01.AC1)', async () => {
  const dir = turboApp();
  const r = await init(dir, ['--yes', '--json']);
  assert.equal(r.code, 0, r.err);
  const report = JSON.parse(r.out);
  assert.ok(report.notRun.some((n: { step: string; why: string }) => n.step === 'uncommitted changes' && /not a git repo/.test(n.why)), JSON.stringify(report.notRun));
});

test('the template as the package carries it: its gitignore is written back as .gitignore (DEC-42)', async () => {
  const carried = join(import.meta.dirname, '../template');
  try {
    execFileSync('node', [join(import.meta.dirname, '../bin/pack-template.mjs')], { stdio: 'ignore' });
    assert.ok(existsSync(join(carried, 'gitignore')) && !existsSync(join(carried, '.gitignore')), 'packed as gitignore');
    const dir = folder();
    await initFolder({ root: dir, yes: true, project: 'acme', template: carried }, null);
    assert.ok(existsSync(join(dir, '.gitignore')) && !existsSync(join(dir, 'gitignore')));
    assert.equal(read(dir, '.gitignore'), readFileSync(join(import.meta.dirname, '../../../template/.gitignore'), 'utf8'));
  } finally {
    // The packed copy would shadow the repository's template for every other run.
    rmSync(carried, { recursive: true, force: true });
  }
});

test('CI\'s checks before each push: the pre-push hook, git pointed at it, text kept in LF (DEC-54)', async () => {
  const dir = folder();
  sh(dir, 'init', '--quiet');
  const r = await init(dir, ['--yes', '--json', '--project', 'acme']);
  assert.equal(r.code, 0, r.err);
  const report = JSON.parse(r.out);
  assert.equal(report.hooks, '.githooks');
  assert.match(read(dir, '.githooks/pre-push'), /pedd check --against "origin\/\$base"/);
  assert.match(read(dir, '.gitattributes'), /^\* text=auto eol=lf$/m);
  assert.equal(execFileSync('git', ['-C', dir, 'config', '--get', 'core.hooksPath'], { encoding: 'utf8' }).trim(), '.githooks');
  if (process.platform !== 'win32') assert.ok(statSync(join(dir, '.githooks/pre-push')).mode & 0o111, 'the hook can be run');
  assert.match(read(dir, 'package.json'), /core\.hooksPath \.githooks/);
});
