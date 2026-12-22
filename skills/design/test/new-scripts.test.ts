// plan-from-routes over a Next app router; axe-stories over a static Storybook with a scheme of its own.

import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import { SKIP } from './browser.ts';

const script = (n: string) => fileURLToPath(new URL(`../scripts/${n}`, import.meta.url));
const fixture = (n: string) => fileURLToPath(new URL(`./fixtures/${n}`, import.meta.url));

test("a first plan from the routes: every page in its default state, a dynamic one pending, the dev script's port (28)", () => {
  const plan: { baseUrl: string; screens: { name: string; route: string; states: string[] }[]; pending: { route: string }[] } = JSON.parse(
    execFileSync('node', [script('plan-from-routes.ts'), fixture('routes')], { encoding: 'utf8' }),
  );
  assert.equal(plan.baseUrl, 'http://localhost:3002');
  assert.deepEqual(
    plan.screens.map((s) => [s.name, s.route, s.states.join()]),
    [
      ['Home', '/', 'default'],
      ['Settings billing', '/settings/billing', 'default'],
    ],
  );
  assert.deepEqual(
    plan.pending.map((p) => p.route),
    ['/invoices/[id]'],
  );
});

test("the catalog's stories with axe, in each scheme the catalog switches (24, 43)", { skip: SKIP }, async () => {
  const { stdout } = await promisify(execFile)(
    'node',
    [script('axe-stories.ts'), fixture('storybook-static'), '--globals', 'scheme:light', '--globals', 'scheme:dark', '--json'],
    { encoding: 'utf8' },
  );
  const r: { stories: number; rows: { id: string; globals: string; violations?: { id: string }[] }[] } = JSON.parse(stdout);
  assert.equal(r.stories, 2, 'docs entries are not stories');
  const failing = r.rows.filter((x) => x.violations?.length).map((x) => `${x.id} ${x.globals} ${x.violations!.map((v) => v.id)}`);
  assert.deepEqual(failing, ['note--muted scheme:dark color-contrast']);
});
