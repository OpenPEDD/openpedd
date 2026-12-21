// token-contrast on a theme that names the ink on a solid "-contrast" and mixes its tints, with
// Tailwind aliases, a chart palette, and a muted text that already fails on the base.

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const SCRIPT = fileURLToPath(new URL('../scripts/token-contrast.ts', import.meta.url));
const cwd = fileURLToPath(new URL('./fixtures/tokens/', import.meta.url));
interface Row {
  theme: string;
  fg: string;
  bg: string;
  ratio: number | null;
  against?: string;
}
interface Report {
  from: string;
  unpaired: string[];
  rows: Row[];
  ramps: { ramp: string }[];
}
const run = (...a: string[]): Report => JSON.parse(execFileSync('node', [SCRIPT, ...a, '--json'], { cwd, encoding: 'utf8' }));
const keys = (r: Report) => [...new Set(r.rows.map((x) => `${x.fg} on ${x.bg}`))].sort();

test('the convention pairs -contrast on its solid, counts an alias once, lists what it cannot pair (7)', () => {
  const r = run('globals.css');
  assert.deepEqual(keys(r), ['foreground on background', 'muted-foreground on background', 'primary-contrast on primary']);
  assert.ok(r.unpaired.some((u) => u.startsWith('primary-foreground')));
});

test("the Brand System's pairs, with color-mix read in oklab (7)", () => {
  const r = run('globals.css', '--pairs', 'roles.md');
  assert.equal(r.from, 'declared');
  assert.deepEqual(keys(r), ['muted-foreground on background', 'primary-contrast on primary', 'primary-foreground on primary-tint']);
  assert.ok(
    r.rows.every((x) => x.ratio !== null),
    JSON.stringify(r.rows.filter((x) => x.ratio === null)),
  );
});

test('only declared tone ramps are ramps: gray is, chart is not (7)', () => {
  assert.deepEqual([...new Set(run('globals.css', '--ramps').ramps.map((x) => x.ramp))], ['gray']);
});

test('against the base, only a pair new or worse fails (8)', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-tokens-'));
  const base = join(dir, 'base.json');
  writeFileSync(base, execFileSync('node', [SCRIPT, 'globals.css', '--pairs', 'roles.md', '--json'], { cwd, encoding: 'utf8' }));
  const same = spawnSync('node', [SCRIPT, 'globals.css', '--pairs', 'roles.md', '--baseline', base, '--fail', '--json'], { cwd, encoding: 'utf8' });
  assert.equal(same.status, 0, 'the base already failed; nothing new');
  assert.ok(JSON.parse(same.stdout).predating > 0);
  const worse = spawnSync('node', [SCRIPT, 'worse.css', '--pairs', 'roles.md', '--baseline', base, '--fail', '--json'], { cwd, encoding: 'utf8' });
  assert.equal(worse.status, 1);
  assert.deepEqual(
    JSON.parse(worse.stdout)
      .rows.filter((x: Row) => x.against === 'worse')
      .map((x: Row) => `${x.theme} ${x.fg}`),
    ['light muted-foreground'],
  );
});
