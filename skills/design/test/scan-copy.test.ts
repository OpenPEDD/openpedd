// scan-copy over well-formed and broken ICU, a sentence in pieces, and the product's own names.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/scan-copy.ts', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/copy/', import.meta.url));
interface Hit {
  key: string;
  text: string;
  file: string;
  why: string;
}
interface Report {
  hits: Record<string, Hit[]>;
  capitalization: { minority: unknown };
  notes: string[];
}
interface ExecError {
  stdout: string;
  status: number;
}
const run = (): Report => JSON.parse(execFileSync('node', [SCRIPT, 'en.json', '--glossary', 'glossary.md', '--json'], { cwd, encoding: 'utf8' }));

test('plurals: well-formed ICU and fixed numbers are not hits; a count with no rule is (23)', () => {
  const r = run();
  assert.deepEqual(
    r.hits.plural.map((h) => h.key),
    ['inbox.unread'],
  );
  assert.deepEqual(
    r.hits.icu.map((h) => [h.key, h.why]),
    [['inbox.broken', 'count: plural with no other']],
  );
});

test('a sentence in pieces says how to fix it, each hit names its file (40)', () => {
  const r = run();
  const piece = r.hits.concatenation.find((h) => h.key === 'terms.start')!;
  assert.match(piece.why, /t\.rich/);
  assert.match(piece.file, /en\.json$/);
});

test("the Glossary's names do not decide capitalization (40)", () => {
  assert.equal(run().capitalization.minority, null);
});

test('a Glossary with no «Names no longer used» says the check did not run (41)', () => {
  assert.ok(run().notes.some((n) => /Names no longer used/.test(n)));
});

test('old names in every language: `always` fails with exit 1, one thing only is listed to read (DEC-67)', () => {
  const dir = fileURLToPath(new URL('./fixtures/copy-old/', import.meta.url));
  let out: string;
  let code = 0;
  try {
    out = execFileSync('node', [SCRIPT, 'messages', '--glossary', 'glossary.md', '--json'], { cwd: dir, encoding: 'utf8' });
  } catch (e) {
    out = (e as ExecError).stdout;
    code = (e as ExecError).status;
  }
  const r: Report = JSON.parse(out);
  assert.equal(code, 1);
  assert.deepEqual(
    r.hits.oldNameAlways.map((h) => [h.key, h.file.replace(/\\/g, '/').split('messages/')[1]]),
    [['list.empty', 'es/home.json']],
  );
  assert.deepEqual(r.hits.oldName.map((h) => h.key).sort(), ['home.lead', 'home.title']);
  assert.match(r.hits.oldName[0].why, /when it names the home screen/);
});
