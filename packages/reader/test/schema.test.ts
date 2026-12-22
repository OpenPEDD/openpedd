// The tables read from what Drizzle keeps (DEC-39, DEC-71). The fixtures are drizzle-kit's own output:
// `drizzle-0` of 0.31.5, `drizzle-1` of 1.0.0-rc.6, with a rename, a drop and two branches from one parent.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { readSchema, readSpec, schemaFiles, toMermaid, viewData } from '../dist/index.js';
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
const flat = (s: Schema | null) =>
  Object.fromEntries(
    s!.tables.map((t) => [
      t.id,
      [
        t.columns
          .map((c) => `${c.name}${c.key ? '*' : ''}${c.nullable ? '?' : ''}`)
          .sort()
          .join(' '),
        t.foreignKeys.map((f) => `${f.columns} > ${f.to}`).join(', '),
        t.guarded,
      ],
    ]),
  );

type Row = Record<string, unknown>;
const column = (table: string, name: string, more: Row = {}): Row => ({
  entityType: 'columns',
  schema: 'public',
  table,
  name,
  type: 'uuid',
  notNull: true,
  ...more,
});
const tableRow = (name: string, isRlsEnabled = true): Row => ({ entityType: 'tables', schema: 'public', name, isRlsEnabled });
const pk = (table: string, columns = ['id']): Row => ({ entityType: 'pks', schema: 'public', table, name: `${table}_pkey`, columns });
const fk = (table: string, col: string, tableTo: string): Row => ({
  entityType: 'fks',
  schema: 'public',
  table,
  name: `${table}_${col}_fkey`,
  columns: [col],
  schemaTo: 'public',
  tableTo,
  columnsTo: ['id'],
});
const state = (...ddl: Row[]) => JSON.stringify({ version: '10', dialect: 'postgres', ddl });
/** The product of the views' tests with a schema: `ENT-01` Job Post (title, invoices ENT-02[]), `ENT-02` Invoice. */
function views(ddl: Row[], sql = '', source: Row = {}, spec = product()) {
  const files = new Map([
    ['db/snapshot.json', state(...ddl)],
    ['db/sql/1.sql', sql],
  ]);
  return viewData(readSpec(spec), {
    files,
    workspace: { views: { 'data-model': { path: 'db/snapshot.json', format: 'drizzle', comments: 'db/sql', ...source } } },
  });
}
const loose = (d: ReturnType<typeof views>, view = 'data-model') => d.loose.filter((l) => l.view === view).map((l) => `${l.kind} ${l.id}`);
const answers = (d: ReturnType<typeof views>) => {
  const m = d.views['data-model'].matrix?.[0];
  return Object.fromEntries((m?.rows ?? []).map((r, i) => [r, m!.cells[i][2]]));
};

test('FR-VEW-34.AC1: Drizzle 1.0, the first state whole and the rest replayed: a rename, a drop, two branches', () => {
  const s = readSchema({ path: 'drizzle-1', format: 'drizzle', schemas: ['public', 'private'] }, load('drizzle-1'));
  assert.equal(s!.problem, null);
  assert.deepEqual(flat(s), {
    customer: ['full_name id*', '', true],
    invoice_tag: ['invoice_id* tag_id*', 'invoice_id > invoices, tag_id > tag', false],
    invoices: ['company_id id* note? replaces_id? status total', 'company_id > customer', true],
    tag: ['color? id* label', '', false],
  });
  assert.deepEqual(
    s!.tables[0].policies.map((p) => [p.name, p.for, p.roles, p.rule]),
    [['company_read', 'SELECT', ['authenticated'], 'using true']],
  );
});

test('FR-VEW-34.AC2: Drizzle 0.x, the last state of meta/, and only the schemas asked for', () => {
  const files = load('drizzle-0');
  assert.deepEqual(schemaFiles({ path: './drizzle-0/', format: 'drizzle' }, files.keys())[0], 'drizzle-0/meta/0001_snapshot.json');
  const s = flat(readSchema({ path: 'drizzle-0', format: 'drizzle' }, files));
  assert.deepEqual(Object.keys(s), ['company', 'invoice_tag', 'invoices', 'tag'], 'public by default');
  assert.deepEqual(s.company, ['id* name', '', true], 'a policy turns the protection on');
  assert.deepEqual(s.tag, ['id* label', '', false]);
});

test('a state with its first missing, one that is not JSON and a format not read: said, never guessed', () => {
  const files = load('drizzle-1');
  for (const p of [...files.keys()]) if (p.includes('_first/')) files.delete(p);
  assert.match(readSchema({ path: 'drizzle-1', format: 'drizzle' }, files)!.problem!, /follows a migration that is not in the folder/);
  assert.match(readSchema({ path: 'a.json', format: 'drizzle' }, new Map([['a.json', '<<<<']]))!.problem!, /not JSON/);
  const other = readSchema({ path: 'a.ts', format: 'typeorm' }, new Map());
  assert.match(other!.problem!, /`typeorm` is not read: drizzle, prisma/);
  assert.equal(readSchema(undefined, files), null);
  const d = viewData(readSpec(product()), { workspace: { views: { 'data-model': { path: 'supabase/schemas', format: 'sql' } } } });
  assert.match(d.views['data-model'].empty!.fill, /not read: drizzle, prisma/);
  assert.deepEqual(loose(d), []);
});

test('FR-VEW-35.AC1: a table is the entity its comment names, else by its name; system and a join are apart', () => {
  const d = views(
    [
      ...['posts', 'invoices', 'session_token', 'post_invoice', 'price_list', 'old'].flatMap((t) => [tableRow(t), column(t, 'id'), pk(t)]),
      column('post_invoice', 'post_id'),
      fk('post_invoice', 'post_id', 'posts'),
      column('post_invoice', 'invoice_id'),
      fk('post_invoice', 'invoice_id', 'invoices'),
    ],
    `COMMENT ON TABLE vacancy IS 'ENT-01 · the post';
-- comment on table price_list is 'system';
alter table public.vacancy rename to posts;
comment on table "public"."session_token" is 'system'; comment on table old is 'ENT-99';`,
  );
  const is = Object.fromEntries(d.views['data-model'].nodes.filter((n) => n.type === 'table').map((n) => [n.label, n.is]));
  assert.deepEqual(is, { posts: 'ENT-01', invoices: 'ENT-02', session_token: 'system', post_invoice: 'join', price_list: null, old: null });
  assert.deepEqual(loose(d), ['undocumented table:price_list', 'unknown-entity table:old']);
});

test('FR-VEW-36.AC1: the four answers; what is missing in the code is shown and never loose', () => {
  const d = views([
    tableRow('job_posts'),
    column('job_posts', 'id'),
    pk('job_posts'),
    column('job_posts', 'salary'),
    column('job_posts', 'created_at'),
    tableRow('invoices'),
    column('invoices', 'id'),
    pk('invoices'),
    column('invoices', 'job_post_id'),
    fk('invoices', 'job_post_id', 'job_posts'),
  ]);
  const a = answers(d);
  assert.equal(a['ENT-01'], 'current');
  assert.equal(a['ENT-01 · title'], 'missing in the code');
  assert.equal(a['ENT-01 · invoices'], 'current', 'many are held by a key on the other side');
  assert.equal(a['ENT-01 · job_posts.salary'], 'undocumented');
  assert.ok(!('ENT-01 · job_posts.created_at' in a), 'when a row was made is the table’s own');
  assert.deepEqual(loose(d), []);
});

test('FR-VEW-36.AC3: a relation is different when its column may be empty and the entity says it may not', () => {
  const spec = product();
  const p = 'spec/foundations/domain/job-post.md';
  spec[p] = spec[p].replace(
    '| `title` |',
    '| `paid_by` | ENT-02 | The invoice that paid it |\n| `old` | ENT-02? | The one before |\n| `total` | derived | Their sum |\n| `title` |',
  );
  const rows = (notNull: boolean) => [
    tableRow('job_post'),
    column('job_post', 'title'),
    column('job_post', 'paid_by_id', { notNull }),
    fk('job_post', 'paid_by_id', 'invoice'),
    column('job_post', 'old_id', { notNull: false }),
    fk('job_post', 'old_id', 'invoice'),
    tableRow('invoice'),
    column('invoice', 'id'),
    pk('invoice'),
  ];
  assert.equal(answers(views(rows(true), '', {}, spec))['ENT-01 · paid_by'], 'current');
  const a = answers(views(rows(false), '', {}, spec));
  assert.equal(a['ENT-01 · paid_by'], 'different');
  assert.equal(a['ENT-01 · old'], 'current');
  assert.equal(a['ENT-01 · total'], 'not comparable');
});

test('FR-VEW-41.AC1: the security view takes the policies from the schema, and a table with no protection is loose', () => {
  const policy = {
    entityType: 'policies',
    schema: 'public',
    table: 'job_posts',
    name: 'own_posts',
    as: 'PERMISSIVE',
    for: 'ALL',
    roles: ['authenticated'],
    using: 'company_id = me()',
    withCheck: null,
  };
  const d = views(
    [
      tableRow('job_posts'),
      column('job_posts', 'id'),
      policy,
      tableRow('invoices', false),
      column('invoices', 'id'),
      tableRow('locked'),
      column('locked', 'id'),
    ],
    "comment on table locked is 'system';",
  );
  assert.deepEqual(loose(d, 'security'), ['unprotected table:invoices'], 'on with no policy is closed, so protected');
});

test('FR-VEW-37.AC1: mermaid draws one, zero or one, and many, on both views', () => {
  const spec = product();
  const p = 'spec/foundations/domain/job-post.md';
  spec[p] = spec[p].replace('| `title` |', '| `quote` | ENT-02? | The first |\n| `last` | ENT-02 | The last |\n| `title` |');
  const d = views(
    [
      tableRow('job_post'),
      column('job_post', 'id'),
      pk('job_post'),
      tableRow('invoice'),
      column('invoice', 'id'),
      column('invoice', 'job_post_id', { notNull: false }),
      fk('invoice', 'job_post_id', 'job_post'),
    ],
    '',
    {},
    spec,
  );
  const e = toMermaid(d.views.entities, 'entities');
  assert.match(e, /n_ENT_01 \|\|--o\| n_ENT_02 : "quote"/);
  assert.match(e, /n_ENT_01 \|\|--\|\| n_ENT_02 : "last"/);
  assert.match(e, /n_ENT_01 \|\|--o\{ n_ENT_02 : "invoices \[\]"/);
  const t = toMermaid(d.views['data-model'], 'data-model');
  assert.match(t, /n_table_invoice \}o--o\| n_table_job_post : "job_post_id"/);
  assert.match(t, /uuid id PK/);
  assert.equal(t, toMermaid(d.views['data-model'], 'data-model'));
});

test('FR-VEW-36.AC2: with no schema named, nothing about tables is loose and the view says what names it', () => {
  const d = viewData(readSpec(product()));
  assert.match(d.views['data-model'].empty!.fill, /views\.data-model/);
  assert.deepEqual(loose(d), []);
});
