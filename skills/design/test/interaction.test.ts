// The sweep on interaction (RULE-36 to RULE-41): where focus goes after a row is removed or a form
// fails, a filter kept in the URL through a reload and Back, a draft that asks before leaving, an edit
// in place that Escape cancels.

import assert from 'node:assert/strict';
import { execFile } from 'node:child_process';
import { mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { after, before, test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';
import type { Expectation, Params, Run, Screen, Step } from '../scripts/sweep.ts';
import type { Server } from './browser.ts';
import { SKIP, serve } from './browser.ts';

const SWEEP = fileURLToPath(new URL('../scripts/sweep.ts', import.meta.url));
const page = (body: string, script = '') =>
  `<!doctype html><html lang="en"><head><title>t</title></head><body><main><h1 id="title" tabindex="-1">Fixture</h1>${body}</main><script>${script}</script></body></html>`;
let app: Server;

before(async () => {
  if (SKIP) return;
  app = await serve({
    // Each Delete removes its row; with ?keep=1 focus goes to the next row's button, or the heading.
    '/rows': () =>
      page(
        '<ul id="rows"><li>A <button class="del">Delete A</button></li><li>B <button class="del">Delete B</button></li></ul>',
        `rows.onclick = (e) => { if (!e.target.matches('.del')) return; const li = e.target.closest('li'), next = li.nextElementSibling ?? li.previousElementSibling; li.remove();
         if (new URLSearchParams(location.search).get('keep')) (next?.querySelector('.del') ?? title).focus(); };`,
      ),
    // The filter lives in the URL with ?url=1: written with replaceState, read on load.
    '/filters': () =>
      page(
        '<label for="by-status">Status</label><select id="by-status"><option value="">All</option><option value="paid">Paid</option></select>',
        `const q = new URLSearchParams(location.search), status = document.getElementById("by-status"); status.value = q.get('status') ?? '';
       status.onchange = () => { if (!q.get('url')) return; q.set('status', status.value); history.replaceState(null, '', '?' + q); };`,
      ),
    // Typing makes a draft; with ?guard=1 leaving asks first.
    '/draft': () =>
      page(
        '<label for="note">Note</label><textarea id="note"></textarea>',
        `note.oninput = () => { if (new URLSearchParams(location.search).get('guard')) window.onbeforeunload = (e) => { e.preventDefault(); e.returnValue = ''; }; };`,
      ),
    // Submitting empty: the error summary takes focus; the field is marked invalid.
    '/form': () =>
      page(
        '<div id="summary" role="alert" tabindex="-1" hidden>There is a problem: <a href="#fullname">Enter a name</a></div><label for="fullname">Name</label><input id="fullname"><button id="save">Save</button>',
        `save.onclick = () => { if (!fullname.value) { summary.hidden = false; fullname.setAttribute('aria-invalid', 'true'); summary.focus(); } };`,
      ),
    // A title edited in place: Enter or a click opens it, Escape puts back the value and the focus.
    '/inline': () =>
      page(
        '<button id="edit" aria-label="Edit title">Q3 plan</button><input id="field" hidden aria-label="Title">',
        `edit.onclick = () => { field.value = edit.textContent; edit.hidden = true; field.hidden = false; field.focus(); };
       field.onkeydown = (e) => { if (e.key !== 'Escape' && e.key !== 'Enter') return; e.preventDefault(); if (e.key === 'Enter') edit.textContent = field.value; field.hidden = true; edit.hidden = false; edit.focus(); };`,
      ),
  });
});
after(() => app?.close());

const sweep = async (screens: Partial<Screen>[]) => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-interaction-test-'));
  const file = join(dir, 'plan.json'),
    out = join(dir, 'out');
  writeFileSync(
    file,
    JSON.stringify({
      baseUrl: app.base,
      contract: false,
      widths: [1280],
      themes: ['light'],
      screens: screens.map((s) => ({ states: ['default'], keyboard: false, ...s })),
    }),
  );
  await promisify(execFile)('node', [SWEEP, file, '--out', out, '--no-shots'], { encoding: 'utf8' });
  const results = JSON.parse(readFileSync(join(out, 'results.json'), 'utf8')).results;
  const list = results.filter((r: Run) => r.kind === 'action');
  return {
    acts: Object.fromEntries(list.map((r: Run) => [r.action, r])),
    on: (screen: string) => list.find((r: Run) => r.screen === screen),
    checklist: readFileSync(join(out, 'checklist.md'), 'utf8'),
  };
};
const act = (name: string, steps: Step[], expect?: Expectation | Expectation[], params?: Params) => ({
  name,
  state: 'default',
  steps,
  ...(expect ? { expect } : {}),
  ...(params ? { params } : {}),
});

test('focus left on <body> after a row is removed is reported; focus moved to the next row is not (RULE-40)', { skip: SKIP }, async () => {
  const { on, checklist } = await sweep([
    { name: 'Lost', route: '/rows', actions: [act('delete', [{ click: 'text=Delete A' }])] },
    { name: 'Kept', route: '/rows?keep=1', actions: [act('delete', [{ click: 'text=Delete A' }], { focus: 'li .del' })] },
  ]);
  const lost = on('Lost'),
    kept = on('Kept');
  assert.equal(lost.focusLost, true);
  assert.equal(kept.focusLost, false);
  assert.equal(kept.expectOk, true);
  assert.match(checklist, /focus lost: delete@1280/);
});

test('a filter in the URL survives a reload; one only in memory is reported (RULE-38)', { skip: SKIP }, async () => {
  const keeps = (route: string) => ({
    name: route,
    route,
    actions: [act('filter', [{ select: ['#by-status', 'paid'] }, { reload: true }], [{ url: 'status=paid' }, { value: ['#by-status', 'paid'] }])],
  });
  const { on } = await sweep([keeps('/filters?url=1'), keeps('/filters')]);
  const [inUrl, inMemory] = ['/filters?url=1', '/filters'].map(on);
  assert.equal(inUrl.expectOk, true, JSON.stringify({ f: inUrl.expectFailed, e: inUrl.stepError, u: inUrl.url }));
  assert.equal(inMemory.expectOk, false);
  assert.match(inMemory.expectFailed.join(' '), /url has status=paid/);
});

test('a draft asks before leaving; one that does not is reported (RULE-37)', { skip: SKIP }, async () => {
  const leaves = (route: string) => ({
    name: route,
    route,
    actions: [
      act('leave', [{ fill: ['#note', 'Half a thought'] }, { reload: true }], [{ beforeunload: true }, { value: ['#note', 'Half a thought'] }]),
    ],
  });
  const { on } = await sweep([leaves('/draft?guard=1'), leaves('/draft')]);
  const [guarded, open] = ['/draft?guard=1', '/draft'].map(on);
  assert.equal(guarded.expectOk, true, JSON.stringify(guarded));
  assert.deepEqual(open.expectFailed, ['beforeunload not asked', 'value #note = Half a thought']);
});

test('a form that fails moves focus to its error summary and marks the field (RULE-39)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Form',
      route: '/form',
      actions: [
        act('empty', [{ click: '#save' }], [{ focus: '#summary' }, '[aria-invalid=true]']),
        act('wrong focus', [{ click: '#save' }], { focus: '#fullname' }),
      ],
    },
  ]);
  assert.equal(acts.empty.expectOk, true, JSON.stringify(acts.empty));
  assert.equal(acts.empty.focusLost, false);
  assert.match(acts['wrong focus'].expectFailed[0], /^focus #fullname: on div#summary/);
});

test('an edit in place: Escape puts back the value and the focus on what opened it (RULE-36)', { skip: SKIP }, async () => {
  const { acts } = await sweep([
    {
      name: 'Inline',
      route: '/inline',
      actions: [
        act(
          'cancel',
          [{ press: 'Tab' }, { press: 'Enter' }, { fill: ['#field', 'Q4 plan'] }, { press: 'Escape' }],
          [{ text: ['#edit', 'Q3 plan'] }, { focus: '#edit' }],
        ),
        act('save', [{ click: '#edit' }, { fill: ['#field', 'Q4 plan'] }, { press: 'Enter' }], [{ text: ['#edit', 'Q4 plan'] }, { focus: '#edit' }]),
      ],
    },
  ]);
  assert.equal(acts.cancel.expectOk, true, JSON.stringify(acts.cancel));
  assert.equal(acts.save.expectOk, true, JSON.stringify(acts.save));
  assert.equal(acts.cancel.focusLost, false);
});
