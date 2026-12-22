// scan-styles over two folders, with arbitrary font sizes.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/scan-styles.ts', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/styles/', import.meta.url));
interface Report {
  files: number;
  census: Record<string, { value: string }[]>;
  findings: Record<string, { items: { value: string }[] }>;
}
const run = (...a: string[]): Report => JSON.parse(execFileSync('node', [SCRIPT, ...a, '--json'], { cwd, encoding: 'utf8' }));

test('every folder given is read (39)', () => {
  assert.equal(run('app', 'ui').files, 2);
});

test('arbitrary font sizes are counted, and those under 11 px reported (22)', () => {
  const r = run('app', 'ui');
  const sizes = r.census.fontSize.map((e) => e.value);
  for (const s of ['text-sm', 'text-[13px]', 'text-[10px]', '0.625rem']) assert.ok(sizes.includes(s), `${s} in ${sizes}`);
  assert.deepEqual(
    r.findings.smallText.items.map((i) => i.value),
    ['text-[10px]', 'font-size: 0.625rem'],
  );
});
