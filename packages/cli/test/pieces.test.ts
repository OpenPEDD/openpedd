import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { main } from '../dist/cli.js';
import { piecesReport } from '../dist/pieces.js';
import { readEvents } from '../dist/steps.js';

const day = (n: number) => `2026-11-${String(n).padStart(2, '0')}T10:00:00.000Z`;
const step = (change: string, stage: string, to: string, n: number) => ({ at: day(n), kind: 'step', id: `${change}/${stage}/a`, to, stage, change });

test('pedd pieces: each kind of piece read by its own rule (ARCH-27, DEC-51)', () => {
  const events: any[] = [];
  for (let i = 1; i <= 10; i++) {
    const c = `CHG-0${10 + i}`;
    events.push(step(c, 'specify', 'started', i), step(c, 'specify', 'delivered', i), step(c, 'specify', i % 3 ? 'passed' : 'rejected', i));
    events.push(step(c, 'build', 'started', i));
  }
  events.push({ at: day(5), kind: 'view', view: 'entities' }, { at: day(6), kind: 'view', view: 'glossary' });
  events.push(
    { at: day(7), kind: 'drill', piece: 'view:security', result: 'caught' },
    { at: day(8), kind: 'drill', piece: 'verify-judge:permissions', result: 'missed' },
  );
  const r = piecesReport(events, { window: 10 });
  const row = (id: string) => r.rows.find((x) => x.id === id)!;
  assert.equal(r.changes, 10);
  assert.equal(row('specify').reading, 'keep');
  assert.deepEqual([row('spec-judge').rejected, row('spec-judge').passed], [3, 7]);
  assert.equal(row('design').reading, 'unused in 10 changes: turn it off for a few, then decide');
  assert.equal(row('view:entities').uses, 1);
  assert.equal(row('view:security').reading, 'keep: caught 1 planted defect', 'an insurance piece is never judged by its use');
  assert.equal(row('verify-judge:permissions').reading, 'improve: missed 1 of 1 planted defects');
  assert.equal(row('check:locked').reading, 'drill due: never judged by its use');
  assert.match(row('view:glossary').reading, /^judged by who reads it/);
  assert.equal(piecesReport(events.slice(0, 8), { window: 10 }).rows.find((x) => x.id === 'design')!.reading, 'too early to judge: 2 of 10 changes');
});

test('pedd pieces drill records a drill; an unknown piece is refused', async () => {
  const root = mkdtempSync(join(tmpdir(), 'pieces-'));
  const out: string[] = [];
  const io = { cwd: root, out: (s: string) => out.push(s), err: (s: string) => out.push(s) };
  assert.equal(await main(['pieces', 'drill', 'view:security', 'caught', '--root', root, '--note', 'a role that can delete invoices'], io), 0);
  assert.equal(await main(['pieces', 'drill', 'nope', 'caught', '--root', root], io), 2);
  const [e] = readEvents(root);
  assert.equal(e.kind, 'drill');
  assert.equal(e.piece, 'view:security');
  assert.equal(e.note, 'a role that can delete invoices');
});
