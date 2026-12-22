import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../check-licenses.ts', import.meta.url));
function run(licenses: Record<string, string[]>, yaml = ''): { code: number | null; out: string } {
  const dir = mkdtempSync(join(tmpdir(), 'licenses-'));
  writeFileSync(join(dir, 'workspace.yaml'), yaml);
  writeFileSync(
    join(dir, 'l.json'),
    JSON.stringify(Object.fromEntries(Object.entries(licenses).map(([l, names]) => [l, names.map((name) => ({ name }))]))),
  );
  const r = spawnSync(process.execPath, [SCRIPT, '--root', dir, '--from', join(dir, 'l.json')], { encoding: 'utf8' });
  return { code: r.status, out: r.stdout + r.stderr };
}

test('a permissive license passes, and an expression that can be met with permissive ones', () => {
  const r = run({ MIT: ['a'], '(MIT OR GPL-3.0-only)': ['b'], 'MIT AND (ISC OR GPL-2.0)': ['c'] });
  assert.equal(r.code, 0, r.out);
  assert.match(r.out, /3 shipped/);
});

test('any other is asked of a person, with the line that accepts it', () => {
  const r = run({ 'LGPL-3.0-or-later': ['@img/x'], 'MIT AND GPL-2.0': ['y'], Unknown: ['z'], 'SEE LICENSE IN MIT': ['w'] });
  assert.equal(r.code, 1);
  for (const n of ['@img/x', 'y', 'z', 'w']) assert.ok(r.out.includes(`✗ ${n}:`) || r.out.includes(`${n}: `), n);
  assert.match(r.out, /"@img\/x": \{ license: "LGPL-3\.0-or-later", why: <reason> \}/);
});

test('an accepted one passes while its license is the same; one with no reason does not', () => {
  const yaml =
    'review:\n  blocking: high\n  licenses:            # decided\n    "@img/x": { license: "LGPL-3.0-or-later", why: linked, not changed }\n    y: { license: GPL-2.0 }\nteam:\n    z: { license: Unknown, why: not here }\n';
  assert.equal(run({ 'LGPL-3.0-or-later': ['@img/x'] }, yaml).code, 0);
  assert.match(run({ 'GPL-3.0': ['@img/x'] }, yaml).out, /it was accepted as LGPL/);
  assert.equal(run({ 'GPL-2.0': ['y'] }, yaml).code, 1);
  assert.equal(run({ Unknown: ['z'] }, yaml).code, 1);
});
