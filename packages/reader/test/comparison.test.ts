// The definition against the code (ARCH-36, DEC-76).
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { COMPARISONS, ITEMS, isRoute, readComparison, readSpec, routeOf } from '../dist/index.js';

const fm = (t: string) => `---\ntitle: ${t}\ndescription: ${t}\nowner: Ana\nversion: "1.0"\nupdated: "2026-12-22"\n---\n\n`;
const SPEC = readSpec({
  'spec/foundations/architecture/permissions.md': `${fm('Roles & Permissions')}## Matrix\n\n| Action | Owner | Seller |\n|---|---|---|\n| \`order.edit\` | \`yes\` | \`own\` |\n| \`order.void\` | \`yes\` | \`no\` |\n`,
});
const compared = (code: Record<string, string>, item: string) =>
  readComparison(SPEC, {}, new Map(Object.entries(code)))
    .filter((r) => r.item === item)
    .map((r) => `${r.what}: ${r.answer}`);

test('COMPARISONS: every item but the two records says how it is compared, and the page says the same (ARCH-36)', () => {
  const said = new Set(COMPARISONS.map((c) => c.item));
  assert.deepEqual(
    ITEMS.map((i) => i.key).filter((k) => !said.has(k)),
    ['initial-assessment', 'seed-data'],
  );
  assert.ok(COMPARISONS.every((c) => c.alone || c.agent || c.person));
  const page = readFileSync(new URL('../../../spec/foundations/architecture/comparison.md', import.meta.url), 'utf8').replaceAll('\r\n', '\n');
  for (const c of COMPARISONS) {
    const row = page.split('\n').find((l) => l.startsWith('|') && l.includes(`\`${c.item}\``));
    assert.ok(row, `${c.item} is in the page`);
    assert.deepEqual(
      row
        .split('|')
        .slice(2, 5)
        .map((x) => x.trim()),
      [c.alone, c.agent, c.person].map((x) => x ?? '—'),
      c.item,
    );
  }
});

test('an action the code never names, and one it asks for and nobody wrote', () => {
  assert.deepEqual(compared({ 'app/a.ts': `if (can('order.edit')) x(); if (can(user, "order.pay")) y(); log('some.other');` }, 'permissions'), [
    'order.edit: current',
    'order.void: missing in the code',
    'order.pay: undocumented',
  ]);
});

test('each route of an app against the screens of its plan, in a repository with several', () => {
  const plan = JSON.stringify({
    screens: [
      { name: 'Orders', route: '/orders?tab=late' },
      { name: 'One', routes: { seller: '/orders/34' } },
    ],
  });
  assert.deepEqual(
    compared(
      {
        'apps/app/design-sweep.json': plan,
        'apps/app/app/(in)/orders/page.tsx': '',
        'apps/app/app/(in)/orders/[id]/page.tsx': '',
        'apps/app/app/(in)/clients/page.tsx': '',
        'apps/app/app/(in)/@modal/(.)orders/page.tsx': '',
        'apps/web/app/about/page.tsx': '',
      },
      'screens-and-navigation',
    ),
    ['/clients: undocumented', '/orders/[id]: current', '/orders: current'],
  );
  assert.deepEqual(compared({ 'design-sweep.json': '{ broken', 'app/page.tsx': '' }, 'screens-and-navigation'), []);
  assert.equal(routeOf('src/app/page.tsx'), '/');
  assert.equal(routeOf('app/orders/list.tsx'), null);
  assert.ok(isRoute('/docs/[...slug]', '/docs/a/b') && !isRoute('/docs/[...slug]', '/docs'));
  assert.ok(isRoute('/views/[[...kind]]', '/views') && !isRoute('/orders', '/orders/34'));
});

test('the keys are compared by name, and what the platform sets is not asked', () => {
  const code = {
    'a.ts': `process.env.MAIL_KEY; process.env['PAY_KEY']; process.env.NODE_ENV; process.env.VERCEL_URL;`,
    'b.py': `os.environ.get("MAP_KEY")`,
    '.env.example': 'MAIL_KEY=\n',
  };
  assert.deepEqual(compared(code, 'environments'), ['MAIL_KEY: current', 'MAP_KEY: undocumented', 'PAY_KEY: undocumented']);
});
