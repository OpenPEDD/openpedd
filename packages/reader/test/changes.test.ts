import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { changeIds, nextChangeId } from '../dist/index.js';
import { readFiles } from '../dist/files.js';

test('nextChangeId: the highest on the base, its archive, its history and every branch, plus one (ARCH-21)', () => {
  const base = {
    'spec/changes/CHG-007/definition.md': '',
    'spec/changes/archive/CHG-012/deltas/DLT-0001.md': '',
    'spec/history/history.jsonl': '{"change": "CHG-015"}\n{"change": null}\n',
    'spec/foundations/glossary.md': 'Mentions CHG-999 in prose, which does not count.',
  };
  const branches = ['spec/changes/CHG-016/definition.md', 'changes/CHG-003/definition.md'];
  assert.equal(nextChangeId(base), 'DEV-016');
  assert.equal(nextChangeId(base, branches), 'DEV-017');
  assert.equal(nextChangeId(base, branches, ['CHG-017']), 'DEV-018');
  assert.deepEqual([...changeIds(base)].sort(), ['CHG-007', 'CHG-012', 'CHG-015']);
});

test('nextChangeId: nothing found starts at DEV-001; the number grows past three digits', () => {
  assert.equal(nextChangeId(), 'DEV-001');
  assert.equal(nextChangeId({}), 'DEV-001');
  assert.equal(nextChangeId(['CHG-999']), 'DEV-1000');
  assert.equal(nextChangeId('{"change": "CHG-041"}'), 'DEV-042');
});

test('nextChangeId: on this repository, after CHG-029', () => {
  const files = readFiles(fileURLToPath(new URL('../../..', import.meta.url)));
  assert.ok(Number(nextChangeId(files).slice(4)) >= 30);
});

test('nextChangeId: DEV and CHG share one count (DEC-60)', () => {
  assert.equal(nextChangeId(['CHG-065']), 'DEV-066');
  assert.equal(nextChangeId(['CHG-065', 'DEV-066']), 'DEV-067');
  assert.equal(nextChangeId({ 'spec/changes/DEV-070/definition.md': '' }, ['spec/changes/CHG-069/definition.md']), 'DEV-071');
});
