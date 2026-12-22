// The sweep on touch (RULE-42 to RULE-47, ARCH-31): a row swiped past its threshold is archived, with
// motion and under reduced motion; a short swipe springs back; a fling commits; a vertical move scrolls
// and leaves the row; Undo brings it back; the mouse does not drag, and the visible control still works;
// a long press repeats; at 390 px every target under 44 px is reported.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Expectation, Plan, Run, Screen, Step } from '../scripts/sweep.ts';
import type { Server } from './browser.ts';
import { SKIP, serve } from './browser.ts';

const SWEEP = fileURLToPath(new URL('../scripts/sweep.ts', import.meta.url));
const page = (
  body: string,
  script = '',
  style = '',
) => `<!doctype html><html lang="en"><head><title>t</title><meta name="viewport" content="width=device-width"><style>
body { margin: 0; font: 16px system-ui } main { padding: 0 16px } button { min-height: 44px; min-width: 44px } ${style}</style></head>
<body><main><h1 id="title" tabindex="-1">Fixture</h1>${body}</main><script>${script}</script></body></html>`;

// A row that a finger swipes left to archive: the axis is decided after 8 px, a vertical move is the
// page's scroll (touch-action: pan-y), it commits past half the width or on a fling (0.4 px/ms over
// 48 px), and springs back otherwise. Only touch and pen drag. Its Archive button does the same.
const ROWS = `<ul id="rows" style="list-style:none;padding:0">${['A', 'B', 'C']
  .map(
    (n) => `<li class="row" data-n="${n}" style="touch-action:pan-y;padding:12px 0;border-bottom:1px solid #ccc;background:#fff">
  Order ${n} <button class="archive">Archive ${n}</button></li>`,
  )
  .join('')}</ul><div id="toast" role="status" hidden>Archived <button id="undo">Undo</button></div><div style="height:2000px"></div>`;
const SWIPE = `
const toast = document.getElementById('toast'); let last = null;
const archive = (li) => { li.hidden = true; last = li; toast.hidden = false; };
document.getElementById('undo').onclick = () => { if (last) last.hidden = false; toast.hidden = true; };
document.querySelectorAll('.archive').forEach((b) => b.onclick = () => archive(b.closest('li')));
for (const li of document.querySelectorAll('.row')) {
  let start = null, axis = null;
  li.addEventListener('pointerdown', (e) => { if (e.pointerType === 'mouse') return; start = { x: e.clientX, y: e.clientY, t: e.timeStamp }; axis = null; });
  li.addEventListener('pointermove', (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, dy = e.clientY - start.y;
    if (!axis && Math.hypot(dx, dy) >= 8) axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
    if (axis === 'x') { li.style.transition = 'none'; li.style.transform = 'translateX(' + Math.min(0, dx) + 'px)'; }
  });
  const end = (e) => {
    if (!start) return;
    const dx = e.clientX - start.x, v = Math.abs(dx) / Math.max(1, e.timeStamp - start.t);
    const commit = axis === 'x' && dx < 0 && (-dx >= li.offsetWidth * 0.5 || (v >= 0.4 && -dx >= 48));
    li.style.transition = 'transform 200ms cubic-bezier(0.2, 0, 0, 1)'; li.style.transform = '';
    if (commit) archive(li);
    start = null;
  };
  li.addEventListener('pointerup', end);
  li.addEventListener('pointercancel', () => { start = null; li.style.transform = ''; });
}`;
// A stepper whose + repeats while held: 400 ms, then every 100 ms (RULE-45).
const STEPPER = `<button id="plus" aria-label="Add one" style="touch-action:none">+</button> <output id="qty">0</output> <span id="repeated" hidden>repeated</span>`;
const HOLD = `let timer; const plus = document.getElementById('plus'), qty = document.getElementById('qty');
const inc = () => { qty.textContent = String(+qty.textContent + 1); if (+qty.textContent >= 3) document.getElementById('repeated').hidden = false; };
plus.addEventListener('pointerdown', () => { inc(); timer = setTimeout(function rep() { inc(); timer = setTimeout(rep, 100); }, 400); });
for (const ev of ['pointerup', 'pointercancel', 'pointerleave']) plus.addEventListener(ev, () => clearTimeout(timer));
plus.addEventListener('contextmenu', (e) => e.preventDefault());`;
let app: Server;

before(async () => {
  if (SKIP) return;
  app = await serve({
    '/rows': () => page(ROWS, SWIPE),
    '/stepper': () => page(STEPPER, HOLD),
    // A 32 px icon button: passes WCAG's 24 px floor, fails the 44 px a finger needs.
    '/small': () => page('<button id="tiny" aria-label="Close" style="min-height:32px;min-width:32px;height:32px;width:32px;padding:0">×</button>'),
  });
});
after(() => app?.close());

const sweep = async (screens: Partial<Screen>[], extra: Plan = {}) => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-touch-test-'));
  const file = join(dir, 'plan.json'),
    out = join(dir, 'out');
  writeFileSync(
    file,
    JSON.stringify({
      baseUrl: app.base,
      contract: false,
      widths: [1280],
      themes: ['light'],
      ...extra,
      screens: screens.map((s) => ({ states: ['default'], keyboard: false, ...s })),
    }),
  );
  await promisify(execFile)('node', [SWEEP, file, '--out', out, '--no-shots'], { encoding: 'utf8' });
  const results = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8')).results;
  return {
    results,
    acts: (name: string) => results.filter((r: Run) => r.kind === 'action' && r.action === name),
    checklist: readFileSync(join(out, 'checklist.md'), 'utf8'),
  };
};
const act = (name: string, steps: Step[], expect: Expectation | Expectation[]) => ({ name, state: 'default', steps, expect });
const ok = (r: Run) => r.stepsOk && r.expectOk !== false;

test('a swipe past half the width archives the row, with motion and under reduced motion, at 390 px in a touch context (RULE-42, RULE-43)', {
  skip: SKIP,
}, async () => {
  const { acts, checklist } = await sweep([
    {
      name: 'Orders',
      route: '/rows',
      actions: [act('swipe archives', [{ swipe: { on: '.row[data-n=A]', to: 'left', by: 0.6 } }], [{ hidden: '.row[data-n=A]' }, '#toast'])],
    },
  ]);
  const runs = acts('swipe archives');
  assert.deepEqual(
    runs.map((r: Run) => [r.width, r.touch, r.motion]),
    [
      [390, true, 'no-preference'],
      [390, true, 'reduce'],
    ],
  );
  for (const r of runs) assert.ok(ok(r), `${r.motion}: ${r.stepError ?? r.expectFailed}`);
  assert.match(checklist, /\| Touch at 390 \|/);
});

test('a short, slow swipe springs back; a fling commits (RULE-43)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Orders',
      route: '/rows',
      actions: [
        act(
          'short swipe',
          [{ swipe: { on: '.row[data-n=A]', to: 'left', by: 0.2, ms: 600 } }],
          [{ visible: '.row[data-n=A]' }, { hidden: '#toast' }],
        ),
        act('fling', [{ swipe: { on: '.row[data-n=A]', to: 'left', by: 0.25, ms: 60 } }], [{ hidden: '.row[data-n=A]' }]),
      ],
    },
  ]);
  for (const r of [...acts('short swipe'), ...acts('fling')]) assert.ok(ok(r), `${r.action} ${r.motion}: ${r.stepError ?? r.expectFailed}`);
});

test('a vertical move scrolls the page and leaves the row alone (RULE-43)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Orders',
      route: '/rows',
      actions: [
        act('vertical', [{ swipe: { on: '#rows', to: 'up', by: 200 } }], [{ scrolled: 'page' }, { visible: '.row[data-n=A]' }, { hidden: '#toast' }]),
        act('tap does not scroll', [{ tap: '#title' }], [{ still: 'page' }]),
      ],
    },
  ]);
  for (const r of [...acts('vertical'), ...acts('tap does not scroll')])
    assert.ok(ok(r), `${r.action} ${r.motion}: ${r.stepError ?? r.expectFailed}`);
});

test('Undo brings the row back (RULE-44)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Orders',
      route: '/rows',
      actions: [
        act(
          'undo',
          [{ swipe: { on: '.row[data-n=B]', to: 'left', by: 0.6 } }, { tap: '#undo' }],
          [{ visible: '.row[data-n=B]' }, { hidden: '#toast' }],
        ),
      ],
    },
  ]);
  for (const r of acts('undo')) assert.ok(ok(r), `${r.motion}: ${r.stepError ?? r.expectFailed}`);
});

test('the mouse does not drag the row; its visible control archives it, at every width (RULE-42)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Orders',
      route: '/rows',
      actions: [
        act('mouse drag', [{ drag: { on: '.row[data-n=A]', to: 'left', by: 0.6 } }], [{ visible: '.row[data-n=A]' }, { hidden: '#toast' }]),
        act('button', [{ click: 'text=Archive A' }], [{ hidden: '.row[data-n=A]' }, '#toast']),
      ],
    },
  ]);
  assert.deepEqual(
    acts('mouse drag').map((r: Run) => r.touch ?? false),
    [false],
    'a mouse action runs in the ordinary context',
  );
  for (const r of [...acts('mouse drag'), ...acts('button')]) assert.ok(ok(r), `${r.action}: ${r.stepError ?? r.expectFailed}`);
});

test('a long press repeats the step (RULE-45)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    { name: 'Stepper', route: '/stepper', actions: [act('hold +', [{ longpress: { on: '#plus', ms: 1100 } }], ['#repeated'])] },
  ]);
  for (const r of acts('hold +')) assert.ok(ok(r), `${r.motion}: ${r.stepError ?? r.expectFailed}`);
});

test('at 390 px in a touch context, every target under 44 px is reported; a mouse context does not (RULE-46)', { skip: SKIP }, async () => {
  const { results, checklist } = await sweep([{ name: 'Small', route: '/small' }], { touch: true, themes: ['light', 'dark'] });
  const touch = results.filter((r: Run) => r.kind === 'touch');
  assert.deepEqual(
    touch.map((r: Run) => [r.width, r.theme]),
    [
      [390, 'light'],
      [390, 'dark'],
    ],
  );
  for (const r of touch) {
    assert.equal(r.check.summary.smallTouchTargets, 1);
    assert.equal(r.check.smallTouchTargets[0].size, '32×32');
  }
  const desktop = results.find((r: Run) => r.kind === 'state');
  assert.equal(desktop.check.summary.smallTouchTargets, null, 'no finger, no 44 px rule');
  assert.equal(desktop.check.summary.smallTargets, 0, '32 px passes WCAG 2.5.8');
  assert.match(checklist, /light: sideways no · under 44 px 1/);
});
