// The tables read from what Prisma keeps (DEC-72). The fixtures are Prisma's own output: `prisma-7` is a schema with
// the first migration 7.10.1 wrote for it, and a second by hand with the protection; `prisma-8`, the contract that
// 8.0.0-rc.45 emitted from its source.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readSchema, readSpec, schemaFiles, schemaFolders, viewData } from '../dist/index.js';
import type { Schema } from '../dist/model/schema.js';
import { product } from './views-fixture.ts';

const FIXTURES = fileURLToPath(new URL('fixtures', import.meta.url));
function load(dir: string, out = new Map<string, string>()): Map<string, string> {
  for (const n of readdirSync(join(FIXTURES, dir))) {
    if (statSync(join(FIXTURES, dir, n)).isDirectory()) load(`${dir}/${n}`, out);
    else out.set(`${dir}/${n}`, readFileSync(join(FIXTURES, dir, n), 'utf8'));
  }
  return out;
}
const byId = (s: Schema | null) => {
  assert.equal(s!.problem, null);
  return Object.fromEntries(s!.tables.map((t) => [t.id, t]));
};
const SCHEMAS = ['public', 'private'];
const seven = (text: string, more: Record<string, string> = {}) =>
  readSchema(
    { path: 'prisma', format: 'prisma' },
    new Map(Object.entries({ 'prisma/schema.prisma': `datasource db {\n  provider = "postgresql"\n}\n${text}`, ...more })),
  );

test('FR-VEW-34.AC3: Prisma 7, every table with the columns, keys and foreign keys of the SQL Prisma writes', () => {
  const files = load('prisma-7');
  const got = byId(readSchema({ path: 'prisma-7/schema.prisma', format: 'prisma', schemas: SCHEMAS }, files));
  const sql = files.get('prisma-7/migrations/20261222120000_first/migration.sql')!;
  const id = (x: string) => x.replace(/"/g, '').replace(/^public\./, '');
  const list = (x: string) => x.split(',').map((c) => id(c.trim()));
  const made = [...sql.matchAll(/CREATE TABLE (\S+) \(([\s\S]*?)\n\);/g)];
  assert.equal(made.length, 13);
  assert.deepEqual(Object.keys(got).sort(), made.map((m) => id(m[1])).sort());
  for (const [, name, body] of made) {
    const t = got[id(name)];
    const columns = [...body.matchAll(/^ {4}"(\w+)" (.+?)(?: DEFAULT .*?)?,?$/gm)].map((m) => {
      const type = m[2].replace(' NOT NULL', '').replace(/"/g, '').toLowerCase();
      return `${m[1]} ${({ serial: 'integer', bigserial: 'bigint' } as Record<string, string>)[type] ?? type}${/NOT NULL/.test(m[2]) ? '' : '?'}`;
    });
    assert.deepEqual(
      t.columns.map((c) => `${c.name} ${c.type}${c.nullable ? '?' : ''}`),
      columns,
      t.id,
    );
    assert.deepEqual(
      t.columns.filter((c) => c.key).map((c) => c.name),
      list(body.match(/PRIMARY KEY \((.*)\)/)![1]),
      t.id,
    );
    const fks = [...sql.matchAll(/ALTER TABLE (\S+) ADD CONSTRAINT "\w+" FOREIGN KEY \(([^)]*)\) REFERENCES (\S+?)\(/g)].filter((m) => m[1] === name);
    assert.deepEqual(t.foreignKeys.map((f) => `${f.columns} > ${f.to}`).sort(), fks.map((m) => `${list(m[2])} > ${id(m[3])}`).sort(), t.id);
  }
  assert.deepEqual(
    got.vacancy.columns.filter((c) => c.unique).map((c) => c.name),
    ['id', 'lead_id'],
  );
  assert.deepEqual(
    got.companies.columns.filter((c) => c.unique).map((c) => c.name),
    ['id', 'tax_id'],
    'a pair is not one alone',
  );
});

test('FR-VEW-35.AC2 · FR-VEW-41.AC2: Prisma 7, what each table is from its `///`, its protection from the migrations', () => {
  const got = byId(readSchema({ path: './prisma-7/', format: 'prisma', schemas: SCHEMAS }, load('prisma-7')));
  assert.equal(got.vacancy.comment, 'ENT-01');
  assert.equal(got['private.PriceList'].comment, 'system');
  assert.equal(got.Skill.comment, 'ENT-02', 'else from the SQL');
  assert.deepEqual([got.vacancy.guarded, got.companies.guarded, got.Skill.guarded], [true, true, false]);
  assert.deepEqual(got.companies.policies, []);
  assert.deepEqual(got.vacancy.policies, [
    { name: 'vacancy_read', for: 'SELECT', roles: ['authenticated', 'staff'], rule: `USING ("company_id" = current_setting('app.company')::uuid)` },
  ]);
  const unmade = byId(seven('model A {\n  id Int @id\n}\n'));
  assert.equal(unmade.A.guarded, null, 'no migration makes it: not said to have none');
  const mysql = readSchema(
    { path: 's.prisma', format: 'prisma' },
    new Map([['s.prisma', 'datasource db {\n  provider = "mysql"\n}\nmodel A {\n  id Int @id\n}']]),
  );
  assert.equal(mysql!.tables[0].guarded, null);
});

test('FR-VEW-34.AC4: Prisma 8, the contract alone, with what each table is from the source beside it', () => {
  const files = load('prisma-8');
  const got = byId(readSchema({ path: 'prisma-8/contract.json', format: 'prisma', schemas: SCHEMAS }, files));
  assert.deepEqual(Object.keys(got), ['companies', 'private.secret', 'skill', 'vacancy', 'vacancy_skill']);
  assert.deepEqual(
    got.vacancy.columns.map((c) => `${c.name} ${c.type}${c.key ? '*' : ''}${c.nullable ? '?' : ''}`),
    ['company_id text', 'id text*', 'salary numeric?', 'status text', 'tags text[]', 'title text'],
  );
  assert.deepEqual(got.vacancy.foreignKeys, [{ columns: ['company_id'], to: 'companies' }]);
  assert.deepEqual(got.vacancy.policies, [{ name: 'vacancy_read', for: 'SELECT', roles: ['app_user'], rule: 'using "title" IS NOT NULL' }]);
  assert.deepEqual([got.vacancy.guarded, got.skill.guarded, got.companies.guarded], [true, true, false]);
  assert.deepEqual([got.vacancy.comment, got.skill.comment], ['ENT-01', null]);
  assert.deepEqual(readSchema({ path: 'prisma-8', format: 'prisma' }, files)!.tables.length, 4, 'its folder too, and only public');
});

test('Prisma: which files are read, and where they are looked for', () => {
  const all = ['p/schema.prisma', 'p/models/a.prisma', 'p/migrations/2_b/migration.sql', 'p/migrations/1_a/migration.sql', 'q/x.sql', 'p/a.json'];
  const of = (path: string, comments?: string) => schemaFiles({ path, format: 'prisma', comments }, all);
  assert.deepEqual(of('p'), ['p/models/a.prisma', 'p/schema.prisma', 'p/migrations/1_a/migration.sql', 'p/migrations/2_b/migration.sql']);
  assert.deepEqual(of('./p/schema.prisma', 'q'), ['p/schema.prisma', 'q/x.sql']);
  assert.deepEqual(schemaFolders({ path: 'p', format: 'prisma' }), ['p']);
  assert.deepEqual(schemaFolders({ path: 'p/schema.prisma', format: 'prisma' }), ['p/schema.prisma', 'p/migrations']);
  assert.deepEqual(schemaFolders({ path: 'schema.prisma', format: 'prisma' }), ['schema.prisma', 'migrations']);
  assert.deepEqual(schemaFolders({ path: 'p/contract.json', format: 'prisma' }), ['p/contract.json', 'p/contract.prisma', 'p/schema.prisma']);
});

test('Prisma: several files are one schema, and what is not read is said', () => {
  const s = byId(
    seven('model A {\n  id Int @id\n  bs B[]\n}\n', {
      'prisma/b.prisma': 'model B {\n  id Int @id\n  aId Int\n  a A @relation(fields: [aId], references: [id])\n}\n',
    }),
  );
  assert.deepEqual(s.B.foreignKeys, [{ columns: ['aId'], to: 'A' }]);
  const problem = (path: string, text: string) => readSchema({ path, format: 'prisma' }, new Map([[path, text]]))!.problem;
  assert.match(problem('a.prisma', '// use prisma-8\nmodel A {}')!, /name the `contract.json`/);
  assert.match(problem('a.prisma', 'datasource db {\n  provider = "mongodb"\n}')!, /MongoDB/);
  assert.match(problem('contract.json', '{"targetFamily":"mongo"}')!, /MongoDB/);
  assert.match(problem('contract.json', '{}')!, /not a contract/);
  assert.equal(readSchema({ path: 'prisma', format: 'prisma' }, new Map())!.found, false);
  const d = viewData(readSpec(product()), { workspace: { views: { 'data-model': { path: 'prisma', format: 'prisma' } } } });
  assert.match(d.views['data-model'].empty!.fill, /prisma contract emit/);
});

test("FR-VEW-35.AC3: names in Prisma's own form meet the entity and its fields", () => {
  const files = new Map([
    [
      'schema.prisma',
      'model JobPost {\n  id Int @id\n  title String\n  createdAt DateTime\n  invoices Invoice[]\n}\nmodel Invoice {\n  id Int @id\n  jobPostId Int?\n  jobPost JobPost? @relation(fields: [jobPostId], references: [id])\n}\n/// ENT-99\nmodel Lost {\n  id Int @id\n}\nmodel Loose {\n  id Int @id\n}\n',
    ],
  ]);
  const d = viewData(readSpec(product()), { files, workspace: { views: { 'data-model': { path: 'schema.prisma', format: 'prisma' } } } });
  const is = Object.fromEntries(d.views['data-model'].nodes.filter((n) => n.type === 'table').map((n) => [n.label, n.is]));
  assert.deepEqual(is, { Invoice: 'ENT-02', JobPost: 'ENT-01', Loose: null, Lost: null });
  const m = d.views['data-model'].matrix![0];
  const answers = Object.fromEntries(m.rows.map((r, i) => [r, m.cells[i][2]]));
  assert.equal(answers['ENT-01 · title'], 'current');
  assert.equal(answers['ENT-01 · invoices'], 'current');
  assert.ok(!Object.keys(answers).some((k) => /createdAt/.test(k)));
  const said = d.loose.filter((l) => l.view === 'data-model').map((l) => `${l.kind} ${l.id}`);
  assert.deepEqual(said.sort(), ['undocumented table:Loose', 'unknown-entity table:Lost']);
  assert.match(d.loose.find((l) => l.id === 'table:Loose')!.message, /`\/\/\/ ENT-nn` above its model/);
});
