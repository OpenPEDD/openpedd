// `pedd draft` (DEC-73): it prints the tables, and writes only the entities, never over one that is there.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { main } from '../dist/cli.js';
import { repo, write } from './helpers.ts';

const FILES = {
  'workspace.yaml': 'project: t\nbranches:\n  base: dev\nviews:\n  data-model: { path: db/snapshot.json, format: drizzle }\n',
  'spec/foundations/domain/order.md':
    '---\ntitle: Order\ndescription: Order\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n---\n\n# ENT-01 · Order\n\nOne.\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| `number` | number | Its number |\n',
  'db/snapshot.json': JSON.stringify({
    version: '10',
    dialect: 'postgres',
    ddl: [
      { entityType: 'tables', schema: 'public', name: 'prices', isRlsEnabled: true },
      { entityType: 'columns', schema: 'public', table: 'prices', name: 'amount', type: 'numeric', notNull: true },
    ],
  }),
};
async function run(cwd: string, ...args: string[]) {
  const out: string[] = [],
    err: string[] = [];
  const code = await main(['draft', ...args], { cwd, out: (s) => out.push(s), err: (s) => err.push(s) });
  return { code, out: out.join('\n'), err: err.join('\n') };
}

test('pedd draft tables prints the table and changes no file (FR-VEW-42)', async () => {
  const { work } = repo(FILES);
  const r = await run(work, 'tables');
  assert.equal(r.code, 0);
  assert.match(r.out, /pgTable\.withRLS\('orders'/);
  assert.deepEqual(readdirSync(join(work, 'db')), ['snapshot.json']);
  assert.equal((await run(work, 'tables', '--write')).code, 2);
  assert.equal((await run(work)).code, 2);
});

test('pedd draft entities --write leaves a new file and never touches it again (FR-VEW-43.AC2)', async () => {
  const { work } = repo(FILES);
  const path = 'spec/foundations/domain/price.md';
  assert.match((await run(work, 'entities')).out, /ENT-02 · Price/);
  assert.throws(() => readFileSync(join(work, path)));
  assert.equal((await run(work, 'entities', '--write')).code, 0);
  assert.match(readFileSync(join(work, path), 'utf8'), /\| `amount` \| decimal \| To write \|/);
  const mine = readFileSync(join(work, path), 'utf8').replace('To write |', 'What it costs |');
  write(work, { [path]: mine });
  await run(work, 'entities', '--write');
  assert.equal(readFileSync(join(work, path), 'utf8'), mine);
});
