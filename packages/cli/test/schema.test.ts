// The tables' schema in `pedd check` and `pedd init` (DEC-71): what a branch adds fails, what was there warns.
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { main } from '../dist/cli.js';
import { init } from '../dist/init.js';
import { readWorkspace } from '../dist/lib/workspace.js';
import { repo, write } from './helpers.ts';

type Row = Record<string, unknown>;
const table = (name: string, isRlsEnabled = true): Row[] => [
  { entityType: 'tables', schema: 'public', name, isRlsEnabled },
  { entityType: 'columns', schema: 'public', table: name, name: 'id', type: 'uuid', notNull: true },
];
const state = (...rows: Row[][]) => JSON.stringify({ version: '10', dialect: 'postgres', ddl: rows.flat() });
const WS = 'project: t\nbranches:\n  base: dev\n';
const VIEWS = 'views:\n  data-model: { path: db/snapshot.json, format: drizzle }\n';

async function loose(cwd: string): Promise<{ code: number; failures: string[]; warnings: string[] }> {
  const out: string[] = [];
  const code = await main(['check', '--only', 'loose', '--against', 'origin/dev', '--json'], {
    cwd,
    out: (s) => out.push(s),
    err: (s) => out.push(s),
  });
  const [r] = JSON.parse(out.join('\n')).checks;
  const said = (xs: { loose: { kind: string; id: string } }[]) => xs.map((x) => `${x.loose.kind} ${x.loose.id}`).sort();
  return { code, failures: said(r.failures), warnings: said(r.warnings) };
}

test('pedd check: a table the branch adds fails, those already there warn, though the file changed (FR-VEW-36.AC4)', async () => {
  const r = repo({ 'workspace.yaml': WS + VIEWS, 'db/snapshot.json': state(table('old_one', false)), 'spec/README.md': '# Spec\n' });
  assert.deepEqual(await loose(r.work), { code: 0, failures: [], warnings: ['undocumented table:old_one', 'unprotected table:old_one'] });
  write(r.work, { 'db/snapshot.json': state(table('old_one', false), table('new_one', false)) });
  assert.deepEqual(await loose(r.work), {
    code: 1,
    failures: ['undocumented table:new_one', 'unprotected table:new_one'],
    warnings: ['undocumented table:old_one', 'unprotected table:old_one'],
  });
});

test('pedd check: starting to name the schema tells of every table and fails none (FR-VEW-36.AC5)', async () => {
  const r = repo({ 'workspace.yaml': WS, 'db/snapshot.json': state(table('old_one')), 'spec/README.md': '# Spec\n' });
  write(r.work, { 'workspace.yaml': WS + VIEWS });
  assert.deepEqual(await loose(r.work), { code: 0, failures: [], warnings: ['undocumented table:old_one'] });
});

// Named, since init.test.ts packs a copy into the package while it runs.
const TEMPLATE = join(import.meta.dirname, '../../../template');
const folder = (files: Record<string, string>) => {
  const d = mkdtempSync(join(tmpdir(), 'pedd-orm-'));
  write(d, files);
  return d;
};
const run = async (files: Record<string, string>, said?: string) => {
  const root = folder(files);
  const asked: string[] = [];
  const report = await init({ root, yes: said === undefined, template: TEMPLATE }, async (q, proposal) => {
    asked.push(q);
    return said !== undefined && /ORM/.test(q) ? said : proposal;
  });
  const yaml = readFileSync(join(root, 'workspace.yaml'), 'utf8');
  return { report, yaml, schema: readWorkspace(root).data.views?.['data-model'], asked };
};
const pkg = (name: string, deps: Record<string, string> = {}) => JSON.stringify({ name, private: true, dependencies: deps });

test('pedd init asks which ORM: Drizzle by default on a new product, none when it keeps no data (FR-WSP-19.AC1)', async () => {
  const a = await run({}, '');
  assert.ok(a.asked.some((q) => /Which ORM/.test(q)));
  assert.deepEqual(a.schema, { path: 'packages/db/drizzle', format: 'drizzle' });
  assert.match(a.yaml, /^views: +# /m, 'its comment kept');
  assert.equal((await run({}, 'none')).schema, undefined);
});

test('pedd init finds the ORM of a running product and where it keeps the tables (FR-WSP-19.AC2)', async () => {
  const mono = { 'package.json': pkg('shop'), 'pnpm-workspace.yaml': 'packages:\n  - packages/*\n' };
  const d = await run({
    ...mono,
    'packages/api/package.json': pkg('api', { 'drizzle-orm': '1' }),
    'packages/db/package.json': pkg('db', { 'drizzle-orm': '1' }),
    'packages/db/drizzle.config.ts': "export default defineConfig({ schema: './src/schema.ts', out: './migrations' });\n",
  });
  assert.deepEqual(d.schema, { path: 'packages/db/migrations', format: 'drizzle' });
  const p = await run({
    ...mono,
    'packages/db/package.json': pkg('db', { '@prisma/client': '7' }),
    'packages/db/prisma/schema.prisma': 'model A {}\n',
  });
  assert.deepEqual(p.schema, { path: 'packages/db/prisma/schema.prisma', format: 'prisma' });
  assert.ok(!p.report.notRun.some((n) => /Prisma/.test(n.step)));
});

test('pedd init finds what Prisma keeps from its config: the contract of 8, the schema and the migrations of 7 (FR-WSP-19.AC4)', async () => {
  const of = async (config: string, files: Record<string, string> = {}) =>
    (await run({ 'package.json': pkg('shop', { prisma: '8' }), 'prisma.config.ts': config, ...files })).schema;
  assert.deepEqual(await of("export default definePrismaConfig({ orm: ormConfig({ contract: './src/prisma/contract.prisma' }) });"), {
    path: 'src/prisma/contract.json',
    format: 'prisma',
  });
  assert.deepEqual(await of("orm: ormConfig({ contract: prisma7Schema('./prisma/schema.prisma') })", { 'prisma/schema.prisma': '' }), {
    path: 'prisma/contract.json',
    format: 'prisma',
  });
  assert.deepEqual(await of("contract: { path: './a.prisma' }, output: './generated'"), { path: 'generated/contract.json', format: 'prisma' });
  assert.deepEqual(await of("defineConfig({ schema: 'db/schema.prisma', migrations: { path: 'db/changes' } })"), {
    path: 'db/schema.prisma',
    format: 'prisma',
    comments: 'db/changes',
  });
  assert.deepEqual(await of("defineConfig({ schema: './db', migrations: { path: './db/migrations' } })"), { path: 'db', format: 'prisma' });
  assert.deepEqual((await run({}, 'prisma')).schema, { path: 'packages/db/src/prisma/contract.json', format: 'prisma' });
});

test('pedd check reads Prisma: a model the branch adds with no entity and no protection fails (FR-VEW-36.AC6)', async () => {
  const model = (n: string, says = '') => `${says}model ${n} {\n  id Int @id\n}\n`;
  const schema = (...m: string[]) => `datasource db {\n  provider = "postgresql"\n}\n${m.join('')}`;
  const r = repo({
    'workspace.yaml': `${WS}views:\n  data-model: { path: prisma/schema.prisma, format: prisma }\n`,
    'prisma/schema.prisma': schema(model('Old')),
    'prisma/migrations/1_a/migration.sql': 'CREATE TABLE "Old" ("id" INTEGER);\n',
    'spec/README.md': '# Spec\n',
  });
  write(r.work, {
    'prisma/schema.prisma': schema(model('Old'), model('New'), model('Session', '/// system\n')),
    'prisma/migrations/2_b/migration.sql':
      'CREATE TABLE "New" ("id" INTEGER);\nCREATE TABLE "Session" ("id" INTEGER);\nALTER TABLE "Session" ENABLE ROW LEVEL SECURITY;\n',
  });
  assert.deepEqual(await loose(r.work), {
    code: 1,
    failures: ['undocumented table:New', 'unprotected table:New'],
    warnings: ['undocumented table:Old', 'unprotected table:Old'],
  });
});

test('pedd init: tables in SQL with no ORM are a gap that names the guide (FR-WSP-19.AC3)', async () => {
  const r = await run({ 'package.json': pkg('shop'), 'supabase/migrations/1_a.sql': 'create table a (id int);\n' });
  assert.equal(r.schema, undefined);
  assert.ok(
    r.report.gaps.some((g) => /supabase\/migrations.*Drizzle \(ARCH-33\)/.test(g)),
    r.report.gaps.join('\n'),
  );
  assert.ok(!(await run({ 'package.json': pkg('shop') })).report.gaps.some((g) => /ORM/.test(g)));
});
