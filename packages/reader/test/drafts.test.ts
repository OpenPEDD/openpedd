// The drafts between entities and tables (DEC-73): what one writes, the reader finds equal to the other side.
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draftEntities, draftTables, readSpec, viewData } from '../dist/index.js';
import { product } from './views-fixture.ts';

const entity = (id: string, name: string, fields: string, more = '') =>
  `---\ntitle: ${name}\ndescription: ${name}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n---\n\n# ${id} · ${name}\n\nOne.\n\n**Kind:** strong · **Key:** \`number\`\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n${fields}\n${more}`;
const spec = (more: Record<string, string> = {}) =>
  readSpec({
    ...product(),
    'spec/foundations/domain/order.md': entity(
      'ENT-03',
      'Order',
      '| `number` | number | Its number |\n| `state` | state | Where it is |\n| `kind` | `sale` · `return` | Which |\n| `job_post` | ENT-01? | For which post |\n| `lines` | ENT-04[] | What it has |\n| `total` | money, derived | The sum |\n| `payer` | who pays | Who |',
      '\n## States\n\n| State | Means |\n|---|---|\n| `open` | Being filled |\n| `sent` | On its way |\n',
    ),
    'spec/foundations/domain/order-line.md': entity(
      'ENT-04',
      'Order line',
      '| `number` | number | Its place |\n| `order` | ENT-03 | Of which order |\n| `paid_on` | date? | When |',
    ),
    ...more,
  });
const source = (path: string, format: string) => ({ views: { 'data-model': { path, format, comments: 'db/sql' } } });
const answers = (model: ReturnType<typeof spec>, path: string, format: string, text: string, sql = '') => {
  const m = viewData(model, {
    files: new Map([
      [path, text],
      ['db/sql/1.sql', sql],
    ]),
    workspace: source(path, format),
  }).views['data-model'].matrix![0];
  return Object.fromEntries(m.rows.map((r, i) => [r, m.cells[i][2]]));
};
type Row = Record<string, unknown>;
const table = (name: string, columns: Row[], more: Row[] = []): Row[] => [
  { entityType: 'tables', schema: 'public', name, isRlsEnabled: true },
  ...[{ name: 'id', type: 'uuid' }, ...columns].map((c) => ({ entityType: 'columns', schema: 'public', table: name, notNull: true, ...c })),
  ...more.map((m) => ({ schema: 'public', table: name, ...m })),
];
const state = (...rows: Row[][]) => JSON.stringify({ version: '10', dialect: 'postgres', ddl: rows.flat() });

test('FR-VEW-42.AC1: the draft in Prisma, read back, is the entities it came from', () => {
  const model = spec();
  const d = draftTables(model, { files: new Map(), workspace: source('db/schema.prisma', 'prisma') });
  assert.deepEqual(d.entities, ['ENT-01', 'ENT-02', 'ENT-03', 'ENT-04']);
  const read = answers(model, 'db/schema.prisma', 'prisma', `datasource db {\n  provider = "postgresql"\n}\n${d.text}`);
  // An invoice of a post is said by the post alone: its column is drafted on the invoice.
  for (const [what, answer] of Object.entries(read))
    if (what === 'ENT-02 · invoices.job_post_id') assert.equal(answer, 'undocumented');
    else assert.equal(answer, what === 'ENT-03 · total' ? 'not comparable' : 'current', what);
});

test('FR-VEW-42.AC1: the draft in Drizzle has each column, its values, its relations and its protection on', () => {
  const { text } = draftTables(spec(), { files: new Map(), workspace: source('db', 'drizzle') });
  assert.match(text, /export const orders = pgTable\.withRLS\('orders', \{/);
  assert.match(text, /jobPostId: uuid\('job_post_id'\)\.references\(\(\): AnyPgColumn => jobPosts\.id\),/);
  assert.match(text, /orderId: uuid\('order_id'\)\.notNull\(\)\.references\(\(\): AnyPgColumn => orders\.id\),/);
  assert.match(text, /in \('open', 'sent'\)/);
  assert.match(text, /in \('sale', 'return'\)/);
  assert.match(text, /unique\('orders_key'\)\.on\(t\.number\)/);
  assert.match(text, /paidOn: date\('paid_on'\),/);
  const orders = text.slice(text.indexOf('orders = '), text.indexOf('\n}', text.indexOf('orders = ')));
  assert.doesNotMatch(orders, /total: |lines/);
});

test('FR-VEW-42.AC2: a type its words do not give is to confirm', () => {
  const { text } = draftTables(spec(), { files: new Map(), workspace: source('db', 'drizzle') }, ['ENT-03']);
  assert.match(text, /payer: text\(\)\.notNull\(\), \/\/ To confirm: the spec says "who pays"/);
  assert.doesNotMatch(text, /order_lines/);
});

test('FR-VEW-42.AC3: an entity with its table, or that nobody wrote, is said and not drafted', () => {
  const files = new Map([['db/s.json', state(table('invoices', [{ name: 'total', type: 'numeric' }]))]]);
  const d = draftTables(spec(), { files, workspace: source('db/s.json', 'drizzle') }, ['ENT-02', 'ENT-99']);
  assert.equal(d.text, '');
  assert.deepEqual(d.left, ['ENT-02 already has its table, `invoices`', 'ENT-99 is no entity of this spec']);
});

test('two that hold many of each other have a table between them, and one that points to two of a kind tells them apart', () => {
  const model = spec({
    'spec/foundations/domain/order.md': entity('ENT-03', 'Order', '| `number` | number | Its number |\n| `tags` | ENT-04[] | Its tags |'),
    'spec/foundations/domain/order-line.md': entity(
      'ENT-04',
      'Tag',
      '| `number` | number | Its number |\n| `orders` | ENT-03[] | Its orders |\n| `parent` | ENT-04? | Under which |',
    ),
  });
  const { text } = draftTables(model, { files: new Map(), workspace: source('db/schema.prisma', 'prisma') }, ['ENT-03', 'ENT-04']);
  assert.match(text, /model OrderTag \{/);
  assert.match(text, /parent Tag\? @relation\("TagParent", fields: \[parentId\]/);
  assert.match(text, /tagsAsParent Tag\[\] @relation\("TagParent"\)/);
  assert.equal(answers(model, 'db/schema.prisma', 'prisma', text)['ENT-03 · tags'], 'current');
});

test('FR-VEW-43.AC1: a table that is none becomes an entity with the next ID, and its columns meet it', () => {
  const text = state(
    table('invoices', [{ name: 'total', type: 'numeric' }]),
    table(
      'price_lists',
      [
        { name: 'name', type: 'text' },
        { name: 'invoice_id', type: 'uuid', notNull: false },
        { name: 'since', type: 'timestamp with time zone' },
      ],
      [{ entityType: 'fks', name: 'f', columns: ['invoice_id'], schemaTo: 'public', tableTo: 'invoices', columnsTo: ['id'] }],
    ),
    table('mail', [{ name: 'to', type: 'text' }]),
  );
  const sql = "comment on table mail is 'system';";
  const files = new Map([
    ['db/s.json', text],
    ['db/sql/1.sql', sql],
  ]);
  const d = draftEntities(readSpec(product()), { files, workspace: source('db/s.json', 'drizzle') }, { today: '2026-12-22' });
  assert.deepEqual([...d.files.keys()], ['spec/foundations/domain/price-list.md']);
  assert.deepEqual([...d.tables], [['ENT-03', 'price_lists']]);
  const model = readSpec({ ...product(), ...Object.fromEntries(d.files) });
  const read = answers(model, 'db/s.json', 'drizzle', text, sql);
  assert.deepEqual(
    Object.entries(read).filter(([k]) => k.startsWith('ENT-03')),
    ['ENT-03', 'ENT-03 · name', 'ENT-03 · invoice', 'ENT-03 · since'].map((k) => [k, 'current']),
  );
  assert.equal(read.price_lists, undefined);
});

test('FR-VEW-35.AC4: a table may keep several entities, and one that names an entity nobody wrote is loose', () => {
  const text = state(
    table(
      'records',
      [
        { name: 'number', type: 'integer' },
        { name: 'order_id', type: 'uuid' },
        { name: 'odd', type: 'text' },
        { name: 'paid_on', type: 'date', notNull: false },
      ],
      [{ entityType: 'fks', name: 'f', columns: ['order_id'], schemaTo: 'public', tableTo: 'records', columnsTo: ['id'] }],
    ),
    table('others', [{ name: 'name', type: 'text' }]),
  );
  const model = spec();
  const sql = "comment on table records is 'ENT-03, ENT-04'; comment on table others is 'ENT-03, ENT-99';";
  const files = new Map([
    ['db/s.json', text],
    ['db/sql/1.sql', sql],
  ]);
  const read = answers(model, 'db/s.json', 'drizzle', text, sql);
  assert.equal(read['ENT-03 · number'], 'current');
  assert.equal(read['ENT-04 · order'], 'current');
  assert.deepEqual(
    Object.keys(read).filter((k) => read[k] === 'undocumented'),
    ['ENT-03 · records.odd', 'others'],
  );
  const d = viewData(model, { files, workspace: source('db/s.json', 'drizzle') });
  assert.deepEqual(
    d.loose.filter((l) => l.view === 'data-model').map((l) => `${l.kind} ${l.id}`),
    ['unknown-entity table:others'],
  );
});
