// plan-from-routes over a Next app router; axe-stories over a static Storybook with a scheme of its own.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { execFile, execFileSync } from 'node:child_process';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { SKIP } from './browser.mjs';

const script = (n) => fileURLToPath(new URL(`../scripts/${n}`, import.meta.url));
const fixture = (n) => fileURLToPath(new URL(`./fixtures/${n}`, import.meta.url));

test("a first plan from the routes: every page in its default state, a dynamic one pending, the dev script's port (28)", () => {
  const plan = JSON.parse(execFileSync('node', [script('plan-from-routes.mjs'), fixture('routes')], { encoding: 'utf8' }));
  assert.equal(plan.baseUrl, 'http://localhost:3002');
  assert.deepEqual(plan.screens.map((s) => [s.name, s.route, s.states.join()]), [['Home', '/', 'default'], ['Settings billing', '/settings/billing', 'default']]);
  assert.deepEqual(plan.pending.map((p) => p.route), ['/invoices/[id]']);
});

test("the catalog's stories with axe, in each scheme the catalog switches (24, 43)", { skip: SKIP }, async () => {
  const { stdout } = await promisify(execFile)('node', [script('axe-stories.mjs'), fixture('storybook-static'), '--globals', 'scheme:light', '--globals', 'scheme:dark', '--json'], { encoding: 'utf8' });
  const r = JSON.parse(stdout);
  assert.equal(r.stories, 2, 'docs entries are not stories');
  const failing = r.rows.filter((x) => x.violations?.length).map((x) => `${x.id} ${x.globals} ${x.violations.map((v) => v.id)}`);
  assert.deepEqual(failing, ['note--muted scheme:dark color-contrast']);
});
