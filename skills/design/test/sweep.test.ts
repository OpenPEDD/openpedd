// The sweep against a fixture app: a page that draws after its data arrives, with no URL contract; a
// development menu's own button; a control a library keeps focus off; a form whose write fails; a
// sign-in per role; a menu of its own with another prefix; two screens whose names share a word.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Plan, Regression, Run, Step } from '../scripts/sweep.ts';
import type { Server } from './browser.ts';
import { SKIP, serve } from './browser.ts';

const SWEEP = fileURLToPath(new URL('../scripts/sweep.ts', import.meta.url));
const page = (body: string, script = '') =>
  `<!doctype html><html lang="en"><head><title>t</title></head><body><main><h1>Fixture</h1>${body}</main><script>${script}</script></body></html>`;
let app: Server,
  label = 'Send';

before(async () => {
  if (SKIP) return;
  app = await serve({
    '/api': () => ({ body: '["Inbox","Sent","Drafts"]', type: 'application/json', delay: 400 }),
    // Draws its buttons only when the data arrives, 400 ms after load: no contract.
    '/late': () =>
      page(
        '<nav id="nav"></nav><button data-dev-menu>Dev</button>' +
          '<a href="/next" aria-disabled="true" data-disabled onfocus="document.querySelector(\'#nav button\')?.focus()">Next</a>',
        `fetch('/api').then(r => r.json()).then(xs => { for (const x of xs) { const b = document.createElement('button'); b.textContent = x; nav.append(b); } });`,
      ),
    '/send': () =>
      page(
        `<label for="subject">Subject</label><input id="subject"><button id="send">${label}</button><p id="err" role="alert" hidden>Not sent. Try again.</p>`,
        `send.onclick = () => { if (new URLSearchParams(location.search).get('pedd-fail-writes')) err.hidden = false; };`,
      ),
    '/sign-in': () =>
      page(
        '<label for="email">Email</label><input id="email"><button id="go">Sign in</button>',
        `go.onclick = () => { document.cookie = 'who=' + email.value + '; path=/'; location.href = '/'; };`,
      ),
    '/': () => page('<p>Home</p>'),
    '/admin': (_u, rq) => page(`<p id="who">${/who=([^;]+)/.exec(rq.headers.cookie ?? '')?.[1] ?? 'nobody'}</p>`),
    '/own-menu': () =>
      page('<p>Empty</p>', `const s = new URLSearchParams(location.search).get('dev-state'); if (s) document.documentElement.dataset.devState = s;`),
  });
});
after(() => app?.close());

// Asynchronous: the fixture server runs in this process and must keep answering.
const sweep = async (plan: Plan, ...args: string[]) => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-sweep-test-'));
  const file = join(dir, 'design-sweep.json'),
    out = join(dir, 'out');
  writeFileSync(file, JSON.stringify({ baseUrl: app.base, widths: [1280], themes: ['light'], ...plan }));
  await promisify(execFile)('node', [SWEEP, file, '--out', out, ...args], {
    encoding: 'utf8',
    env: { ...process.env, TEST_ADMIN_EMAIL: 'ana@example.com' },
  });
  return { out, results: JSON.parse(readFileSync(join(out, 'results.json'), 'utf8')) };
};
const LATE = { contract: false, ignore: ['[data-dev-menu]'], screens: [{ name: 'Mail', route: '/late', states: ['default'] }] };

test('without the contract, the page is measured once it settles (6), the menu is ignored (37), a disabled control is not unreachable (36)', {
  skip: SKIP,
}, async () => {
  const walk = (await sweep(LATE)).results.results.find((r: Run) => r.kind === 'keyboard').keyboard;
  assert.equal(walk.focusable, 3, JSON.stringify(walk));
  assert.equal(walk.reached, 3);
  assert.deepEqual(walk.unreachable, []);
});

test('base against base changes nothing; base against the change shows only the change (4)', { skip: SKIP }, async () => {
  const plan = {
    contract: false,
    screens: [
      { name: 'Send', route: '/send', states: ['default'] },
      { name: 'Mail', route: '/late', states: ['default'] },
    ],
  };
  const base = await sweep(plan, '--default-only', '--shots-only');
  const same = (await sweep(plan, '--default-only', '--shots-only', '--baseline', base.out)).results.regression;
  assert.deepEqual(
    same.map((r: Regression) => r.status),
    ['same', 'same'],
  );
  label = 'Send the message';
  try {
    const changed = (await sweep(plan, '--default-only', '--shots-only', '--baseline', base.out)).results.regression;
    assert.deepEqual(
      changed.map((r: Regression) => [r.shot.split('/')[0], r.status]),
      [
        ['send', 'changed'],
        ['mail', 'same'],
      ],
    );
    assert.ok(changed[0].aria, 'the accessibility tree changed too');
  } finally {
    label = 'Send';
  }
});

test('an action checks a field kept what was typed (15)', { skip: SKIP }, async () => {
  const fill: Step[] = [{ fill: ['#subject', 'March'] }, { click: '#send' }];
  const { results } = await sweep(
    {
      contract: false,
      screens: [
        {
          name: 'Send',
          route: '/send',
          states: ['default'],
          keyboard: false,
          actions: [
            {
              name: 'fails, keeps',
              state: 'default',
              params: { 'fail-writes': 1 },
              steps: fill,
              expect: ['[role=alert]', { value: ['#subject', 'March'] }],
            },
            { name: 'lost', state: 'default', params: { 'fail-writes': 1 }, steps: fill, expect: { value: ['#subject', 'April'] } },
          ],
        },
      ],
    },
    '--no-shots',
  );
  const acts = Object.fromEntries(results.results.filter((r: Run) => r.kind === 'action').map((r: Run) => [r.action, r]));
  assert.equal(acts['fails, keeps'].expectOk, true);
  assert.equal(acts.lost.expectOk, false);
  assert.deepEqual(acts.lost.expectFailed, ['value #subject = April']);
});

test('zoom at 200 % and text spacing are modes (16)', { skip: SKIP }, async () => {
  const { results } = await sweep(
    {
      contract: false,
      widths: [375, 1280],
      modes: ['zoom-200', 'text-spacing'],
      screens: [{ name: 'Send', route: '/send', states: ['default'], keyboard: false }],
    },
    '--no-shots',
  );
  const modes = results.results.filter((r: Run) => r.mode).map((r: Run) => `${r.mode}@${r.width}:${r.check?.width}`);
  assert.deepEqual(modes, ['zoom-200@1280:640', 'text-spacing@375:375', 'text-spacing@1280:1280']);
});

test('each role signs in from the environment, on its own route (5, 33)', { skip: SKIP }, async () => {
  const { results } = await sweep(
    {
      contract: false,
      login: {
        admin: { route: '/sign-in', steps: [{ fill: ['#email', '$TEST_ADMIN_EMAIL'] }, { click: '#go' }], ready: 'text=Home' },
        seller: { route: '/sign-in', steps: [{ fill: ['#email', '$TEST_SELLER_EMAIL'] }, { click: '#go' }] },
      },
      screens: [
        {
          name: 'Admin',
          routes: { admin: '/admin', seller: '/admin' },
          route: '/',
          roles: ['admin', 'seller'],
          states: ['default'],
          keyboard: false,
          actions: ['admin', 'seller'].map((role) => ({
            name: role,
            role,
            state: 'default',
            steps: [],
            expect: { text: ['#who', 'ana@example.com'] },
          })),
        },
      ],
    },
    '--no-shots',
  );
  const acts = Object.fromEntries(results.results.filter((r: Run) => r.kind === 'action').map((r: Run) => [r.action, r]));
  assert.equal(acts.admin.expectOk, true);
  assert.equal(acts.seller.expectOk, false);
  assert.match(results.signIn.seller, /TEST_SELLER_EMAIL/);
  assert.ok(results.results.every((r: Run) => r.url!.includes('/admin')));
});

test("a menu of its own: the plan's prefix (34); --only names a screen exactly (35)", { skip: SKIP }, async () => {
  const { results } = await sweep(
    {
      paramPrefix: 'dev-',
      screens: [
        { name: 'Products', route: '/own-menu', states: ['empty'], keyboard: false },
        { name: 'Products client', route: '/own-menu', states: ['empty'], keyboard: false },
      ],
    },
    '--no-shots',
    '--only',
    'Products',
  );
  const states = results.results.filter((r: Run) => r.kind === 'state');
  assert.deepEqual(
    states.map((r: Run) => [r.screen, r.confirmed]),
    [['Products', true]],
  );
  assert.match(states[0].url, /dev-state=empty/);
});
