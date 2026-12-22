// The derivations and what a change leaves to review (DEC-75).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import type { NoImpact } from '../dist/index.js';
import { changesBetween, crossings, DERIVATIONS, DEVELOPMENT_TYPES, ITEMS, readImpact, readNoImpact, readSpec, stageOf } from '../dist/index.js';

const fm = (title: string) => `---\ntitle: ${title}\ndescription: ${title}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n---\n\n`;
const entity = (id: string, name: string, more = '') =>
  `${fm(name)}# ${id} · ${name}\n\nOne.\n\n## Fields\n\n| Field | Type | What it holds |\n|---|---|---|\n| \`number\` | number | Its number |\n${more}`;
const prd = (code: string, text: string, fr: string) =>
  `${fm(code)}# ${code}\n\n${text}\n\n## Functional requirements\n\n| ID | Requirement | Flows | Criteria | Status |\n|---|---|---|---|---|\n| \`FR-${code}-01\` | ${fr} | F1 | AC1 | draft |\n\n## Acceptance criteria\n\n| ID | Given | When | Then |\n|---|---|---|---|\n| \`FR-${code}-01.AC1\` | A | B | C |\n`;
const FILES: Record<string, string> = {
  'spec/foundations/domain/order.md': entity('ENT-01', 'Order'),
  'spec/foundations/domain/client.md': entity('ENT-02', 'Client'),
  'spec/foundations/rules/sales.md': `${fm('Sales')}## RULE-01 · A client who owes cannot buy [#rule-01]\n\nOf \`ENT-02\`.\n`,
  'spec/foundations/glossary.md': `${fm('Glossary')}| Term | Is |\n|---|---|\n| Remito | The paper that goes with the goods |\n`,
  'spec/modules/README.md': `${fm('Modules')}| Module | Code |\n|---|---|\n| [Orders](orders/prd.md) | \`ORD\` |\n| [Clients](clients/prd.md) | \`CLI\` |\n`,
  'spec/modules/orders/prd.md': prd('ORD', 'Takes an order (`ENT-01`).', 'The system shall store the order and print its remito'),
  'spec/modules/clients/prd.md': prd('CLI', 'Keeps the clients (`ENT-02`).', 'The system shall stop a sale by `RULE-01`'),
};
const base = readSpec(FILES);
const after = (edits: Record<string, string>) => readSpec({ ...FILES, ...edits });
const withField = { 'spec/foundations/domain/order.md': entity('ENT-01', 'Order', '| `hour` | time | When it is delivered |\n') };
const keys = (xs: { key: string }[]) => xs.map((x) => x.key).sort();

test('DERIVATIONS: each uses only what an earlier one completed, in the same delivery or before (ARCH-34)', () => {
  const done = new Map<string, number>();
  for (const d of DERIVATIONS) {
    for (const u of d.uses) {
      assert.ok(done.has(u), `${d.name} uses ${u}, which nothing completed yet`);
      assert.ok(done.get(u)! <= (d.delivery ?? 4), `${d.name} is delivered before ${u}`);
    }
    if (!done.has(d.completes)) done.set(d.completes, d.delivery ?? 4);
  }
  assert.deepEqual([...done.keys()].sort(), ITEMS.map((i) => i.key).sort());
});

test('DERIVATIONS and DEVELOPMENT_TYPES are the tables their pages show', () => {
  const page = (p: string) => readFileSync(new URL(`../../../spec/foundations/architecture/${p}.md`, import.meta.url), 'utf8');
  const names = Object.fromEntries(ITEMS.map((i) => [i.key, i.name]));
  const derivations = page('derivations');
  for (const [n, d] of DERIVATIONS.entries()) {
    const row = `| ${n + 1} | ${d.name} | ${d.uses.map((u) => names[u]).join(', ') || '—'} | ${names[d.completes]} | ${d.decides} | ${d.confirms} | \`${d.stage}\` | ${d.delivery ?? 'Each module'} |`;
    assert.ok(derivations.includes(row), row);
  }
  const types = page('development');
  for (const t of DEVELOPMENT_TYPES)
    assert.match(types, new RegExp(`^\\| ${t.name} \\| ${t.group} \\| .*\\| ${t.track ? `\`${t.track}\`` : '—'} \\|$`, 'm'), t.name);
});

test('an entity that changes leaves to review only what uses it (ARCH-35)', () => {
  const i = readImpact(base, after(withField));
  assert.deepEqual(keys(i.changed), ['ENT-01']);
  assert.deepEqual(keys(i.toReview), ['prd:orders']);
  assert.deepEqual(i.toReview[0].because, ['ENT-01']);
  assert.equal(i.entry, 'entities');
  assert.equal(i.type.key, 'functional-change');
  assert.equal(i.items.find((x) => x.key === 'data')!.state, 'in the code');
  assert.equal(i.items.find((x) => x.key === 'rules')!.state, 'no impact');
  assert.deepEqual(i.stages, ['specify', 'architect', 'build', 'verify']);
});

test('what is changed too, or said to have no impact with its reason, stops there (ARCH-35)', () => {
  const both = {
    ...withField,
    'spec/modules/orders/prd.md': prd('ORD', 'Takes an order (`ENT-01`) with its hour.', 'The system shall store the order and print its remito'),
  };
  assert.deepEqual(readImpact(base, after(both)).toReview, []);
  const said = (n: Partial<NoImpact>) => readImpact(base, after(withField), [{ changed: 'ENT-01', in: 'all', reason: 'Only shown', ...n }]);
  assert.deepEqual(said({}).toReview, []);
  assert.deepEqual(said({ in: 'PRD' }).toReview, []);
  assert.deepEqual(said({ in: 'orders' }).toReview, []);
  assert.equal(said({ in: 'clients' }).toReview.length, 1);
  assert.equal(said({ reason: '' }).toReview.length, 1, 'with no reason it does not count');
  assert.match(said({ reason: '' }).notes[0], /says no reason/);
  assert.match(said({ changed: 'ENT-02' }).notes[0], /did not change here/);
});

test('a term of the glossary reaches what says it; a new date or an aligned table changes nothing', () => {
  const term = { 'spec/foundations/glossary.md': FILES['spec/foundations/glossary.md'].replace('The paper', 'The signed paper') };
  assert.deepEqual(keys(readImpact(base, after(term)).toReview), []);
  // The glossary is no source of a PRD: it reaches rules and entities. One that names it is reviewed.
  const rule = { 'spec/foundations/rules/sales.md': `${FILES['spec/foundations/rules/sales.md']}\nThe remito is signed.\n` };
  assert.deepEqual(keys(readImpact(after(rule), after({ ...rule, ...term })).toReview), ['RULE-01']);
  const same = {
    'spec/foundations/domain/order.md': FILES['spec/foundations/domain/order.md'].replace('1.0', '1.1').replace('| number |', '|   number   |'),
  };
  assert.deepEqual(changesBetween(base, after(same)), []);
});

test('a requirement changes with its criteria; the kind follows what changed (ARCH-35)', () => {
  const ac = { 'spec/modules/orders/prd.md': FILES['spec/modules/orders/prd.md'].replace('| C |', '| D |') };
  assert.deepEqual(keys(readImpact(base, after(ac)).changed), ['FR-ORD-01']);
  assert.equal(readImpact(base, base).type.key, 'correction');
  const { 'spec/modules/orders/prd.md': _, ...without } = FILES;
  assert.equal(readImpact(base, readSpec(without)).type.key, 'retirement');
  const module = { 'spec/modules/README.md': `${FILES['spec/modules/README.md']}| [Stock](stock/prd.md) | \`STK\` |\n` };
  assert.equal(readImpact(base, after({ ...module, ...withField })).type.key, 'module-change');
  assert.equal(stageOf('integrations'), 'architect');
});

test('two developments cross when both change the same, or one changes what the other uses (ARCH-35)', () => {
  const now = after(withField);
  const mine = changesBetween(base, now);
  const uses = changesBetween(
    base,
    after({
      'spec/modules/orders/prd.md': prd('ORD', 'Takes an order (`ENT-01`) by phone.', 'The system shall store the order and print its remito'),
    }),
  );
  assert.deepEqual(crossings(now, mine, uses), [{ mine: 'ENT-01', theirs: 'prd:orders', item: 'entities', how: 'uses' }]);
  const other = changesBetween(base, after({ 'spec/foundations/domain/order.md': entity('ENT-01', 'Order', '| `day` | date | When |\n') }));
  assert.equal(crossings(now, mine, other)[0].how, 'same');
  assert.deepEqual(crossings(now, mine, mine), []);
});

test('readNoImpact reads the table of the definition', () => {
  const s = after({
    'spec/changes/DEV-009/definition.md': `${fm('DEV-009')}## No impact\n\n| Changed | In | Why |\n|---|---|---|\n| \`ENT-01\` | PRD | Only shown |\n`,
  });
  assert.deepEqual(readNoImpact(s, 'DEV-009'), [{ changed: 'ENT-01', in: 'PRD', reason: 'Only shown' }]);
});
