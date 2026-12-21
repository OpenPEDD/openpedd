// page-check on a page with what libraries ship: .sr-only text and a hidden input of a select.

import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { pw, SKIP } from './browser.ts';

const CHECK = readFileSync(fileURLToPath(new URL('../scripts/page-check.js', import.meta.url)), 'utf8');
const SR = 'position:absolute;width:1px;height:1px;padding:0;margin:-1px;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap;border:0';
const HTML = `<!doctype html><html lang="en"><body><h1>Settings</h1>
  <button style="width:40px;height:40px">×<span style="${SR}">Close the settings dialog</span></button>
  <div role="combobox" aria-label="Plan" tabindex="0" style="width:120px;height:40px">Pro</div>
  <input aria-hidden="true" tabindex="-1" style="${SR}" value="pro">
  <input id="name" style="width:200px;height:40px"></body></html>`;

test('sr-only text is not clipped, a hidden input needs no label; a real field does (17)', { skip: SKIP }, async () => {
  const browser = await pw.chromium.launch();
  try {
    const page = await browser.newPage();
    await page.setContent(HTML);
    const r = JSON.parse(await page.evaluate(CHECK));
    assert.equal(r.summary.clipped, 0, JSON.stringify(r.clipped));
    assert.deepEqual(
      r.unlabelled.map((u: { el: string }) => u.el),
      ['#name'],
    );
  } finally {
    await browser.close();
  }
});
