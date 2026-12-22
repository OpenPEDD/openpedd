// Holding still and holding to the design (RULE-48 to RULE-50, ARCH-28): frames.ts judges recorded
// frames; the sweep records them on a slow load and after a watched action, and compares the app with
// the design's board. Each failure the rules name has a fixture that makes it, and one that does not.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Frame, Region } from '../scripts/frames.ts';
import { compare, judge } from '../scripts/frames.ts';
import type { Plan, Run, Screen } from '../scripts/sweep.ts';
import type { Server } from './browser.ts';
import { SKIP, serve } from './browser.ts';

const SWEEP = fileURLToPath(new URL('../scripts/sweep.ts', import.meta.url));

// ── The judge, on frames written by hand ──
// The frames here are drawn, so judge and compare always answer: never unverified.
type Judged = Exclude<ReturnType<typeof judge>, { unverified: string }>;
type Compared = Exclude<ReturnType<typeof compare>, { unverified: string }>;
const f = (t: number, r: Record<string, Region>, extra: Partial<Frame> = {}) => ({ t, u: '/x', vw: 390, vh: 844, r, blank: false, ...extra });
const H: Region = [0, 0, 390, 120, 0, 0],
  L: Region = [0, 120, 390, 300, 0, 0],
  N: Region = [0, 780, 390, 64, 1, 0];

test('a list that grows down, with the rest still, holds', () => {
  const st = judge([f(0, { header: H, list: L, nav: N }), f(400, { header: H, list: [0, 120, 390, 900, 0, 0], nav: N })]) as Judged;
  assert.equal(st.ok, true, JSON.stringify(st));
});

test('a header that grows when the data arrives moves, and so does the list under it', () => {
  const st = judge([f(0, { header: [0, 0, 390, 85, 0, 0], list: [0, 85, 390, 300, 0, 0] }), f(400, { header: H, list: L })]) as Judged;
  assert.deepEqual(st.moved.map((m) => m.region).sort(), ['header', 'list']);
});

test('a bar shown on the first frame and hidden on the next is shown then gone; a fixed one that comes late is late', () => {
  const st = judge([f(0, { header: H, list: L, nav: N }), f(16, { header: H, list: L }), f(300, { header: H, list: L, dock: N })]) as Judged;
  assert.deepEqual(
    st.removed.map((m) => m.region),
    ['nav'],
  );
  assert.deepEqual(
    st.late.map((m) => m.region),
    ['dock'],
  );
});

test('what is under the list may move; what is declared may move is reported, not failed', () => {
  const st = judge([
    f(0, { list: L, footer: [0, 420, 390, 40, 0, 0], banner: [0, 0, 390, 40, 0, 'shown only with overdue invoices'] }),
    f(400, { list: [0, 120, 390, 600, 0, 0], footer: [0, 720, 390, 40, 0, 0], banner: [0, 0, 390, 40, 0, 'shown only with overdue invoices'] }),
  ]) as Judged;
  assert.equal(st.ok, true, JSON.stringify(st));
  assert.deepEqual(st.mayMove, [{ region: 'banner', why: 'shown only with overdue invoices' }]);
});

test('a blank frame after the screen showed is reported; the frames before it first paints are not', () => {
  const st = judge([f(0, {}, { blank: true }), f(16, { header: H }), f(32, { header: H }, { blank: true }), f(48, { header: H })]) as Judged;
  assert.equal(st.blank.length, 1);
});

test('the judge starts at the URL the action lands on', () => {
  const st = judge([f(0, { header: [0, 0, 390, 60, 0, 0] }), { ...f(50, { header: H }), u: '/detail' }, { ...f(80, { header: H }), u: '/detail' }], {
    since: 0,
  }) as Judged;
  assert.equal(st.ok, true, JSON.stringify(st));
});

test('against the design: edge to edge in one only, a region missing, another order, another height', () => {
  const d: Pick<Frame, 'vw' | 'r'> = {
    vw: 390,
    r: { island: [0, 0, 390, 200, 0, 0], actions: [16, 210, 358, 56, 0, 0], list: [0, 280, 390, 400, 0, 0] },
  };
  const app: Pick<Frame, 'vw' | 'r'> = {
    vw: 390,
    r: { island: [16, 16, 358, 140, 0, 0], list: [0, 180, 390, 400, 0, 0], extra: [0, 600, 390, 40, 0, 0] },
  };
  const c = compare(app, d) as Compared;
  assert.deepEqual(c.missing, ['actions']);
  assert.deepEqual(c.extra, ['extra']);
  assert.match(c.differs.find((x) => x.region === 'island')!.why.join(), /edge to edge in the design, inset in the app/);
  assert.match(c.differs.find((x) => x.region === 'island')!.why.join(), /140 px tall in the app, 200 in the design/);
  assert.equal((compare(d, d) as Compared).ok, true);
});

// ── The sweep, in a browser ──
const delayOf = 'const DELAY = +(new URLSearchParams(location.search).get("pedd-delay") || 0);';
const page = (
  body: string,
  script = '',
) => `<!doctype html><html lang="en"><head><title>Orders</title><meta name="viewport" content="width=device-width">
<style>body{margin:0;font:16px/1.5 system-ui;display:flex;flex-direction:column;min-height:100svh} main{flex:1} .sk{display:inline-block;height:.78em;width:6em;background:#ddd;vertical-align:middle;border-radius:4px}
[data-pedd-region=nav]{position:fixed;bottom:0;left:0;right:0;height:64px;background:#eee;display:flex} [data-pedd-region=nav] a{flex:1;min-height:44px;text-align:center;padding-top:20px}
.row{height:56px;border-bottom:1px solid #ccc;display:flex;align-items:center;padding:0 16px} .chip{display:inline-block;height:32px;width:72px;border-radius:16px;background:#cde;margin-right:8px}</style></head>
<body>${body}<script>${delayOf}${script}</script></body></html>`;
const ISLAND = (chips: number) =>
  `<section data-pedd-region="summary" style="background:#036;color:#fff;padding:16px"><p style="margin:0">Due this month</p><p id="figure" style="margin:0;font-size:32px"><span class="sk"></span></p><div>${'<span class="chip"></span>'.repeat(chips)}</div></section>`;
const LIST =
  '<ul data-pedd-region="list" id="list" style="list-style:none;margin:0;padding:0">' +
  '<li class="row"><span class="sk"></span></li>'.repeat(3) +
  '</ul>';
const NAV = '<nav data-pedd-region="nav"><a href="/good">Orders</a><a href="/tab2" id="tab2">Invoices</a></nav>';
const ARRIVE = (chipsLoaded: number) => `setTimeout(() => { document.getElementById('figure').textContent = '$1,240';
  document.querySelector('[data-pedd-region=summary] div').innerHTML = '${'<span class="chip"></span>'.repeat(chipsLoaded)}';
  document.getElementById('list').innerHTML = ['A','B','C','D','E','F'].map((n) => '<li class="row">Order ' + n + '</li>').join(''); }, DELAY);`;

let app: Server;
before(async () => {
  if (SKIP) return;
  app = await serve({
    // The loading state draws the same island, chips and rows: only the list grows.
    '/good': () => page(`<main>${ISLAND(3)}${LIST}</main>${NAV}`, ARRIVE(3)),
    // The island loads with no chips, so it is shorter: the figure line and the list move when they come.
    '/no-chips': () => page(`<main>${ISLAND(0)}${LIST}</main>${NAV}`, ARRIVE(3)),
    // The bottom bar waits to know who signed in, and the detail's chrome is hidden after paint.
    '/late-nav': () =>
      page(
        `<main>${ISLAND(3)}${LIST}</main>`,
        ARRIVE(3) + `setTimeout(() => document.body.insertAdjacentHTML('beforeend', ${JSON.stringify(NAV)}), 300);`,
      ),
    '/effect': () =>
      page(
        `<main>${ISLAND(3)}${LIST}</main>${NAV}`,
        ARRIVE(3) + `requestAnimationFrame(() => requestAnimationFrame(() => document.querySelector('[data-pedd-region=nav]').remove()));`,
      ),
    // A tab whose screen first renders nothing (code loading with no fallback), and one that keeps the frame.
    '/tabs-blank': () =>
      page(
        `<main id="m">${ISLAND(3)}${LIST}</main>${NAV}`,
        `document.getElementById('tab2').onclick = (e) => { e.preventDefault(); history.pushState({}, '', '/tab2');
      const m = document.getElementById('m'); m.innerHTML = ''; setTimeout(() => { m.innerHTML = ${JSON.stringify(ISLAND(3) + LIST)}; }, 250); };`,
      ),
    '/tabs-held': () =>
      page(
        `<main id="m">${ISLAND(3)}${LIST}</main>${NAV}`,
        `document.getElementById('tab2').onclick = (e) => { e.preventDefault();
      e.currentTarget.setAttribute('aria-current', 'page'); setTimeout(() => { history.pushState({}, '', '/tab2'); document.getElementById('m').innerHTML = ${JSON.stringify(ISLAND(3) + LIST)}; }, 250); };`,
      ),
    // The design: the island edge to edge with the actions under it; the app's island a floating card.
    '/board.html': () => `<!doctype html><html><head><title>Board</title><style>body{margin:0;font:16px system-ui}</style></head><body><main>
      <section data-pedd-region="summary" style="background:#036;height:200px"></section><div data-pedd-region="actions" style="height:56px;margin:8px 16px;background:#ccc"></div>
      <ul data-pedd-region="list" style="margin:0;padding:0;height:400px"></ul></main></body></html>`,
    '/card': () =>
      page(
        `<main><section data-pedd-region="summary" style="background:#036;height:200px;margin:16px;border-radius:16px"><div style="height:56px"></div></section><ul data-pedd-region="list" style="margin:0;padding:0;height:400px"></ul></main>`,
      ),
    '/faithful': () =>
      page(
        `<main><section data-pedd-region="summary" style="background:#036;height:200px"></section><div data-pedd-region="actions" style="height:56px;margin:8px 16px;background:#ccc"></div><ul data-pedd-region="list" style="margin:0;padding:0;height:400px"></ul></main>`,
      ),
  });
});
after(() => app?.close());

const sweep = async (screens: Partial<Screen>[], extra: Plan = {}, flags: string[] = []) => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-stability-test-'));
  const file = join(dir, 'plan.json'),
    out = join(dir, 'out');
  writeFileSync(
    file,
    JSON.stringify({
      baseUrl: app.base,
      contract: false,
      widths: [390],
      themes: ['light'],
      delay: 700,
      loadingAt: 300,
      ...extra,
      screens: screens.map((s) => ({ states: ['default'], keyboard: false, ...s })),
    }),
  );
  await promisify(execFile)('node', [SWEEP, file, '--out', out, ...flags], { encoding: 'utf8', maxBuffer: 1 << 24 });
  const results = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8')).results;
  return {
    dir,
    out,
    results,
    load: (n: string) => results.find((r: Run) => r.screen === n && r.kind === 'shift'),
    checklist: readFileSync(join(out, 'checklist.md'), 'utf8'),
  };
};

test('a slow load whose loading state has the loaded shape holds still; its two screenshots are saved side by side (RULE-48)', {
  skip: SKIP,
}, async () => {
  const { load, checklist } = await sweep([{ name: 'Good', route: '/good' }]);
  const st = load('Good').stability;
  assert.equal(st.ok, true, JSON.stringify(st));
  assert.ok(existsSync(load('Good').shot), 'side by side');
  assert.match(checklist, /\| Holds still \(slow load, watched actions\) \|/);
  assert.match(checklist, /\| 1 of 1 \|/);
});

test('an island that loads without its chips moves when they come, and the list under it (RULE-48)', { skip: SKIP }, async () => {
  const { load, checklist } = await sweep([{ name: 'No chips', route: '/no-chips' }], {}, ['--no-shots']);
  const st = load('No chips').stability;
  assert.equal(st.ok, false);
  assert.ok(
    st.moved.some((m: { region: string }) => m.region === 'summary'),
    JSON.stringify(st.moved),
  );
  assert.match(checklist, /0 of 1: load@390 summary moved/);
});

test('a bottom bar that waits for the sign-in is late; one hidden after paint was shown then gone (RULE-49)', { skip: SKIP }, async () => {
  const { load } = await sweep(
    [
      { name: 'Late', route: '/late-nav' },
      { name: 'Effect', route: '/effect' },
    ],
    {},
    ['--no-shots'],
  );
  assert.deepEqual(
    load('Late').stability.late.map((m: { region: string }) => m.region),
    ['nav'],
  );
  assert.deepEqual(
    load('Effect').stability.removed.map((m: { region: string }) => m.region),
    ['nav'],
  );
});

test('a tab that blanks its screen while the next one loads is caught; one that keeps the screen and marks the tab at once holds (RULE-49)', {
  skip: SKIP,
}, async () => {
  const act = { name: 'tab', state: 'default', steps: [{ tap: '#tab2' }], watch: true };
  const { results } = await sweep(
    [
      { name: 'Blank', route: '/tabs-blank', actions: [act] },
      { name: 'Held', route: '/tabs-held', actions: [act] },
    ],
    {},
    ['--no-shots'],
  );
  const of = (n: string) => results.filter((r: Run) => r.screen === n && r.kind === 'action');
  assert.deepEqual(
    of('Blank').map((r: Run) => [r.width, r.touch, r.motion]),
    [
      [390, true, 'no-preference'],
      [390, true, 'reduce'],
    ],
  );
  for (const r of of('Blank')) assert.ok(r.stability.blank.length, JSON.stringify(r.stability));
  for (const r of of('Held')) assert.equal(r.stability.ok, true, JSON.stringify(r.stability));
});

test('against the design: a floating card where the board is edge to edge, and the actions missing; the faithful screen is the same (RULE-50)', {
  skip: SKIP,
}, async () => {
  const reference = `${'BASE'}/board.html?w={width}&t={theme}`;
  const { results, checklist } = await sweep(
    [
      { name: 'Card', route: '/card', reference },
      { name: 'Faithful', route: '/faithful', reference },
    ].map((s) => ({ ...s, reference: s.reference.replace('BASE', app.base) })),
    { fidelityWidths: [390], themes: ['light', 'dark'] },
  );
  const of = (n: string) => results.filter((r: Run) => r.screen === n && r.kind === 'fidelity');
  assert.deepEqual(
    of('Card').map((r: Run) => r.theme),
    ['light', 'dark'],
  );
  for (const r of of('Card')) {
    assert.deepEqual(r.fidelity.missing, ['actions']);
    assert.match(JSON.stringify(r.fidelity.differs), /edge to edge in the design, inset in the app/);
    assert.ok(existsSync(r.shot));
  }
  for (const r of of('Faithful')) assert.equal(r.fidelity.ok, true, JSON.stringify(r.fidelity));
  assert.match(checklist, /390: missing actions · summary: edge to edge in the design, inset in the app/);
});

test('--content writes what each screen shows, region by region: the data the boards are drawn from', { skip: SKIP }, async () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-content-'));
  await sweep([{ name: 'Good', route: '/good' }], {}, ['--no-shots', '--content', join(dir, 'content.json')]);
  const c = JSON.parse(readFileSync(join(dir, 'content.json'), 'utf8')).screens.Good;
  assert.equal(c.route, '/good');
  assert.ok(c.regions.summary.lines.includes('Due this month'));
  assert.deepEqual(c.regions.nav.actions, ['Orders', 'Invoices']);
  assert.equal(c.regions.list.count, 6);
});
