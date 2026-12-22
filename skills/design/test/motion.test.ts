// scan-styles on motion (RULE-35): transition: all, layout properties, raw and long durations, reduced motion.

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/scan-styles.ts', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/motion/', import.meta.url));
// What scan-styles --json prints, as these tests read it.
interface Scan {
  findings: Record<string, { total: number; items: { value: string }[] }>;
  census: { duration: { value: string }[] };
}
const run = (...a: string[]): Scan => JSON.parse(execFileSync('node', [SCRIPT, ...a, '--json'], { cwd, encoding: 'utf8' }));
const values = (r: Scan, k: string) => r.findings[k].items.map((i) => i.value);

test('motion: transition: all, a layout property, a raw or long duration, each reported where it is', () => {
  const r = run('app', 'tokens');
  assert.deepEqual(values(r, 'transitionAll'), ['transition-all']);
  assert.deepEqual(values(r, 'layoutMotion'), ['transition-[height]', 'transition: width 300ms ease-out']);
  assert.deepEqual(
    values(r, 'rawDuration'),
    ['transition: width 300ms ease-out', 'animation: spin 1.2s linear infinite'],
    'a duration through a token is not raw; one in a token file is not reported',
  );
  assert.deepEqual(values(r, 'longDuration'), ['duration-700', 'animation: spin 1.2s linear infinite']);
  const durations = r.census.duration.map((d) => d.value);
  for (const d of ['700ms', '200ms', '150ms', '300ms', '1200ms']) assert.ok(durations.includes(d), `${d} in ${durations}`);
});

test('motion: animations with no reduced-motion guard anywhere are one finding; a guard anywhere clears it', () => {
  assert.equal(run('app').findings.noReducedMotion.total, 1);
  assert.equal(run('app', 'guarded').findings.noReducedMotion.total, 0);
  assert.equal(run('guarded').findings.noReducedMotion.total, 0);
});

test('motion: --max-duration sets what counts as long', () => {
  assert.deepEqual(values(run('app', '--max-duration', '1000'), 'longDuration'), ['animation: spin 1.2s linear infinite']);
});
