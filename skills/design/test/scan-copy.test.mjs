// scan-copy over well-formed and broken ICU, a sentence in pieces, and the product's own names.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/scan-copy.mjs', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/copy/', import.meta.url));
const run = () => JSON.parse(execFileSync('node', [SCRIPT, 'en.json', '--glossary', 'glossary.md', '--json'], { cwd, encoding: 'utf8' }));

test('plurals: well-formed ICU and fixed numbers are not hits; a count with no rule is (23)', () => {
  const r = run();
  assert.deepEqual(r.hits.plural.map((h) => h.key), ['inbox.unread']);
  assert.deepEqual(r.hits.icu.map((h) => [h.key, h.why]), [['inbox.broken', 'count: plural with no other']]);
});

test('a sentence in pieces says how to fix it, each hit names its file (40)', () => {
  const r = run();
  const piece = r.hits.concatenation.find((h) => h.key === 'terms.start');
  assert.match(piece.why, /t\.rich/);
  assert.match(piece.file, /en\.json$/);
});

test("the Glossary's names do not decide capitalization (40)", () => {
  assert.equal(run().capitalization.minority, null);
});

test('a Glossary with no «Names no longer used» says the check did not run (41)', () => {
  assert.ok(run().notes.some((n) => /Names no longer used/.test(n)));
});
