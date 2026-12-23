import assert from 'node:assert/strict';
import { test } from 'node:test';
import { DERIVATIONS, ITEMS, readChecklist, readDefinition, startChecklist } from '../dist/index.js';

const doc = (...rows: string[]) => `---\nstatus: draft\n---\n\n# D\n\n| Item | State | Answer |\n|---|---|---|\n${rows.join('\n')}\n`;

test('readChecklist: an item is settled only with its answer written (ARCH-37)', () => {
  const c = readChecklist(
    doc('| Goal | answered | |', '| **Roles** | not applicable | The same as today |', '| Brand | team | |', '| The form | missing | |'),
  )!;
  assert.deepEqual(
    c.items.map((i) => [i.key, i.settled]),
    [
      ['goal', false],
      ['roles', true],
      ['brand', false],
    ],
  );
  assert.deepEqual(c.others, ['The form']);
  assert.equal(c.next!.key, 'goal-definition');
  assert.equal(readChecklist(doc('| The form | missing | |')), null, 'no item of the map');
});

test('readChecklist: with several rows of an item, one open leaves it open', () => {
  const c = readChecklist(
    doc('| Permissions | answered | Admins |', '| Permissions: invoices | missing | |', '| Permissions: notes | answered | All |'),
  )!;
  assert.equal(c.items.length, 1);
  assert.equal(c.items[0].state, 'missing');
});

test('readChecklist: no step of Architecture comes before Business, Domain and Product are settled (ARCH-37)', () => {
  let text = startChecklist('# D\n');
  assert.equal(readChecklist(text)!.items.length, ITEMS.length);
  const order: string[] = [];
  for (let c = readChecklist(text)!; c.next; c = readChecklist(text)!) {
    const item = ITEMS.find((i) => i.key === c.next!.completes)!;
    if (item.part === 'Architecture') assert.deepEqual(c.waitsFor, [], item.name);
    order.push(item.part);
    text = text.replace(`| ${item.name} | missing | |`, `| ${item.name} | answered | yes |`);
  }
  assert.equal(order.length, ITEMS.length);
  assert.deepEqual([...new Set(order)].at(-1), 'Architecture');
  assert.deepEqual(readChecklist(text)!.waitsFor, []);
});

test('the derivations of a product reach Architecture after the other parts, but for the PRD of each module (ARCH-37)', () => {
  const part = new Map(ITEMS.map((i) => [i.key, i.part]));
  const first = DERIVATIONS.findIndex((d) => part.get(d.completes) === 'Architecture');
  assert.deepEqual(
    DERIVATIONS.slice(first)
      .filter((d) => part.get(d.completes) !== 'Architecture')
      .map((d) => d.completes),
    ['prd'],
  );
});

test('startChecklist: it fills the empty table of a new branch, and keeps what is written', () => {
  const born = "---\nstatus: draft\n---\n\n# DEV-001 · x\n\n## Items\n\n| Item | State | Client's words |\n|---|---|---|\n\n## Summary\n";
  const t = startChecklist(born);
  assert.equal(readDefinition(t).items.length, ITEMS.length);
  assert.equal(startChecklist(t), t);
  const own = startChecklist('# D\n\nAsked.\n\n## Business\n\n| Item | State | What he said |\n|---|---|---|\n| Dates | answered | June |\n');
  assert.ok(own.indexOf('## Checklist') > own.indexOf('Asked.') && own.indexOf('## Checklist') < own.indexOf('## Business'));
  assert.match(own, /\| Dates \| answered \| June \|/);
});
