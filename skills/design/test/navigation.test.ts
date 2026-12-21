// Screens, drawers and motion (RULE-51 to RULE-53, ARCH-29): the sweep opens each drawer from its screen
// and from its address, checks Back, saving, asking before losing what was typed and a role without
// permission; old pages must redirect keeping the address; a detail enters from the right, Back from the
// left, a tab rises with its marker moved first, and a first load does not move.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Drawer, Plan, Run, Screen } from '../scripts/sweep.ts';
import type { Server } from './browser.ts';
import { SKIP, serve } from './browser.ts';

const SWEEP = fileURLToPath(new URL('../scripts/sweep.ts', import.meta.url));
const page = (
  body: string,
  script = '',
  style = '',
) => `<!doctype html><html lang="en"><head><title>Products</title><meta name="viewport" content="width=device-width">
<style>body{margin:0;font:16px system-ui} button,a{min-height:44px;min-width:44px} [role=dialog]{position:fixed;right:0;top:0;bottom:0;width:min(480px,100%);background:#fff;border-left:1px solid #000;padding:16px}
[role=alertdialog]{position:fixed;inset:30% 10%;background:#fff;border:2px solid #000;padding:16px} ${style}</style></head>
<body><main><h1>Products</h1>${body}</main><script>${script}</script></body></html>`;

// A drawer as RULE-52 asks: ?product=new; opening pushes; Back (popstate) closes; a link opens it;
// Escape with something typed asks; saving goes back the step this visit added; a seller never sees it.
const GOOD = `<button id="new">New product</button><ul id="rows"><li>Pen</li></ul>
<div role="dialog" aria-modal="true" aria-labelledby="dt" hidden><h2 id="dt">New product</h2><label>Name <input id="name"></label> <button id="save">Save</button></div>
<div role="alertdialog" aria-labelledby="at" hidden><h2 id="at">Leave without saving?</h2><button id="stay">Stay</button></div>`;
const GOOD_JS = `
const dlg = document.querySelector('[role=dialog]'), ask = document.querySelector('[role=alertdialog]'), name = document.getElementById('name');
const seller = new URLSearchParams(location.search).get('as') === 'seller';
let pushed = false;
const sync = () => { const p = new URLSearchParams(location.search).get('product');
  if (p && seller) { const u = new URL(location.href); u.searchParams.delete('product'); history.replaceState(null, '', u); dlg.hidden = true; return; }
  dlg.hidden = p !== 'new'; if (dlg.hidden) { name.value = ''; ask.hidden = true; } };
document.getElementById('new').onclick = () => { const u = new URL(location.href); u.searchParams.set('product', 'new'); history.pushState(null, '', u); pushed = true; sync(); name.focus(); };
addEventListener('popstate', sync);
const close = () => { if (pushed) { pushed = false; history.back(); } else { const u = new URL(location.href); u.searchParams.delete('product'); history.replaceState(null, '', u); sync(); } };
addEventListener('keydown', (e) => { if (e.key === 'Escape' && !dlg.hidden) { if (name.value) ask.hidden = false; else close(); } });
document.getElementById('save').onclick = () => { const li = document.createElement('li'); li.textContent = name.value; li.dataset.saved = ''; document.getElementById('rows').append(li); name.value = ''; close(); };
sync();`;
// A drawer that is a page's state only: no address, Escape drops what was typed.
const BAD_JS = `
const dlg = document.querySelector('[role=dialog]'), name = document.getElementById('name');
document.getElementById('new').onclick = () => { dlg.hidden = false; };
addEventListener('keydown', (e) => { if (e.key === 'Escape') { dlg.hidden = true; name.value = ''; } });
document.getElementById('save').onclick = () => { dlg.hidden = true; };`;

// Navigation with motion: the screen wrapper enters by its class, the direction from what navigated.
const NAV_CSS = `@keyframes r{from{transform:translateX(2rem);opacity:0}} @keyframes l{from{transform:translateX(-2rem);opacity:0}} @keyframes u{from{transform:translateY(8px);opacity:0}}
@keyframes f{from{opacity:0}} .in-right{animation:r 300ms cubic-bezier(.2,0,0,1)} .in-left{animation:l 300ms cubic-bezier(.2,0,0,1)} .in-up{animation:u 200ms cubic-bezier(.2,0,0,1)}
@media (prefers-reduced-motion: reduce){.in-right,.in-left,.in-up{animation:f 200ms}} nav{position:fixed;bottom:0;left:0;right:0;display:flex;background:#eee} nav a{flex:1;text-align:center}`;
const NAV = (late: boolean) =>
  `<div data-pedd-screen id="screen"><p>List</p><a href="/detail" id="row">Order A</a></div>
<nav data-pedd-region="nav"><a href="/list" id="t1" aria-current="page">Orders</a><a href="/invoices" id="t2">Invoices</a></nav>` +
  `<script>const LATE = ${late};</script>`;
const NAV_JS = `
const scr = document.getElementById('screen');
const show = (html, how) => { scr.className = ''; void scr.offsetWidth; scr.innerHTML = html; scr.className = 'in-' + how; };
document.getElementById('row').onclick = (e) => { e.preventDefault(); history.pushState({ d: 1 }, '', '/detail'); show('<p>Order A</p><button id="back">Back</button>', 'right');
  document.getElementById('back').onclick = () => history.back(); };
addEventListener('popstate', () => show('<p>List</p>', 'left'));
document.getElementById('t2').onclick = (e) => { e.preventDefault(); const t = e.currentTarget;
  if (!LATE) { document.getElementById('t1').removeAttribute('aria-current'); t.setAttribute('aria-current', 'page'); }
  setTimeout(() => { history.pushState({}, '', '/invoices'); show('<p>Invoices</p>', 'up');
    if (LATE) setTimeout(() => { document.getElementById('t1').removeAttribute('aria-current'); t.setAttribute('aria-current', 'page'); }, 150); }, 150); };`;

let app: Server;
before(async () => {
  if (SKIP) return;
  app = await serve({
    '/products': () => page(GOOD, GOOD_JS),
    '/bad': () => page(GOOD.replace(/<div role="alertdialog"[\s\S]*<\/div>$/, ''), BAD_JS),
    // A page the drawer replaced: one keeps the rest of the address, one drops it.
    '/products/new': (url) => ({ status: 308, headers: { location: `/products?product=new&${url.searchParams}` } }),
    '/old': () => ({ status: 302, headers: { location: '/products?product=new' } }),
    '/list': () => page(NAV(false), NAV_JS, NAV_CSS),
    '/late': () => page(NAV(true), NAV_JS, NAV_CSS),
    // A first load that slides in: it should not move.
    '/slide': () => page('<div data-pedd-screen class="in-right"><p>Hello</p></div>', '', NAV_CSS + '.in-right{animation-duration:900ms}'),
  });
});
after(() => app?.close());

const sweep = async (screens: Partial<Screen>[], extra: Plan = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-nav-test-'));
  const file = join(dir, 'plan.json'),
    out = join(dir, 'out');
  writeFileSync(
    file,
    JSON.stringify({
      baseUrl: app.base,
      contract: false,
      widths: [390],
      themes: ['light'],
      delay: 300,
      drawerWidths: [390, 1280],
      ...extra,
      screens: screens.map((s) => ({ states: ['default'], keyboard: false, ...s })),
    }),
  );
  await promisify(execFile)('node', [SWEEP, file, '--out', out, '--no-shots'], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const json = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8'));
  return { ...json, checklist: readFileSync(join(out, 'checklist.md'), 'utf8') };
};
const drawer: Drawer = {
  name: 'New product',
  param: 'product',
  value: 'new',
  open: [{ click: '#new' }],
  fill: [{ fill: ['#name', 'Ink'] }],
  save: [{ click: '#save' }],
  deniedRole: 'seller',
};
const roles = { roles: ['admin', 'seller'], routes: { admin: '/products', seller: '/products?as=seller' } };

test('a drawer with its address passes every check at 390 and 1280: from the screen, from the address, Back, no reopening, asking, a role without permission (RULE-52)', {
  skip: SKIP,
}, async () => {
  const { results, checklist } = await sweep([{ name: 'Products', route: '/products', ...roles, drawers: [drawer] }]);
  const runs = results.filter((r: Run) => r.kind === 'drawer');
  assert.deepEqual(
    runs.map((r: Run) => r.width),
    [390, 1280],
  );
  for (const r of runs) assert.ok(r.ok, JSON.stringify(r.checks));
  assert.match(checklist, /\| Drawers \|/);
  assert.match(checklist, /New product: ok/);
});

test('a drawer that is only a page state fails: no address, Back does not close it, Escape drops what was typed (RULE-52)', {
  skip: SKIP,
}, async () => {
  const { results } = await sweep([{ name: 'Bad', route: '/bad', drawers: [{ ...drawer, deniedRole: undefined }] }]);
  const r = results.find((x: Run) => x.kind === 'drawer');
  assert.match(String(r.checks.fromScreen), /the address has no product=new/);
  assert.match(String(r.checks.fromAddress), /did not open/);
  assert.equal(r.checks.asks, 'it closed with what was typed, without asking');
  assert.match(String(r.checks.denied), /^not run/);
});

test('an old page redirects to the drawer keeping the address; one that drops it is reported (RULE-52)', { skip: SKIP }, async () => {
  const { redirects, checklist } = await sweep([], {
    redirects: [
      { from: '/products/new', to: '/products?product=new' },
      { from: '/old', to: '/products?product=new' },
    ],
  });
  assert.equal(redirects[0].result, true, JSON.stringify(redirects[0]));
  assert.equal(redirects[1].result, 'dropped the rest of the address');
  assert.match(checklist, /`\/old` → \*\*dropped the rest of the address\*\*/);
});

test('a detail enters from the right, Back from the left, a tab rises with its marker first; under reduced motion, a fade (RULE-53)', {
  skip: SKIP,
}, async () => {
  const acts = [
    { name: 'detail', state: 'default', steps: [{ click: '#row' }], watch: true, enters: 'right' },
    { name: 'back', state: 'default', steps: [{ click: '#row' }, { wait: 500 }, { click: '#back' }], watch: true, enters: 'left' },
    { name: 'tab', state: 'default', steps: [{ click: '#t2' }], watch: true, enters: 'up', marks: '#t2' },
  ];
  const { results } = await sweep(
    [
      { name: 'List', route: '/list', actions: acts },
      { name: 'Late', route: '/late', actions: [acts[2]] },
    ],
    { widths: [390] },
  );
  const of = (s: string, a: string) => results.filter((r: Run) => r.screen === s && r.kind === 'action' && r.action === a);
  for (const a of ['detail', 'back', 'tab']) {
    assert.deepEqual(
      of('List', a).map((r: Run) => r.motion),
      ['no-preference', 'reduce'],
    );
    for (const r of of('List', a)) assert.ok(r.expectOk !== false, `${a} ${r.motion}: ${r.expectFailed} ${r.stability?.enters}`);
  }
  const late = of('Late', 'tab').find((r: Run) => r.motion === 'no-preference');
  assert.match(late.expectFailed.join(), /#t2: marked \d+ ms after the screen arrived/);
});

test('a first load that slides in fails; the screen moving by a transform is not a layout jump (RULE-53, RULE-48)', { skip: SKIP }, async () => {
  const { results } = await sweep([{ name: 'Slide', route: '/slide' }]);
  const st = results.find((r: Run) => r.kind === 'shift').stability;
  assert.equal(st.ok, false);
  assert.ok(st.firstLoadMoves.includes('@screen'), JSON.stringify(st.firstLoadMoves));
  assert.deepEqual(st.moved, []);
});
