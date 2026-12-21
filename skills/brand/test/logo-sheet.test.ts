// logo-sheet and the shared SVG audit: the concepts tested side by side (the brand, step 3; MKT-34).

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { auditSvg } from '../scripts/svg.ts';
import { tree } from './make.ts';

const SCRIPT = fileURLToPath(new URL('../scripts/logo-sheet.ts', import.meta.url));
const clean = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 256 256"><title>A</title><path fill="#1a1a2e" d="M0 0h256v256H0z"/></svg>';
const rough =
  '<svg xmlns="http://www.w3.org/2000/svg" width="100" height="300"><defs><linearGradient id="g"/><filter id="f"/></defs><text x="0" y="20">Acme</text><image href="a.png"/><path fill="#111" d="M0 0h1v1z"/><path fill="#222" d="M0 0h1v1z"/><path fill="#333" d="M0 0h1v1z"/><path fill="#444" d="M0 0h1v1z" filter="url(#f)"/></svg>';

test('the audit: a master holds vectors only; what weakens a mark is a warning', () => {
  assert.deepEqual(auditSvg(clean), []);
  const codes = Object.fromEntries(auditSvg(rough).map((x) => [x.code, x.level]));
  for (const c of ['no-viewbox', 'no-title', 'live-text', 'raster']) assert.equal(codes[c], 'fail', c);
  for (const c of ['filter', 'many-colors', 'gradient']) assert.equal(codes[c], 'warn', c);
  assert.equal(auditSvg('<svg viewBox="0 0 100 300"><title>t</title></svg>').find((x) => x.code === 'tall')?.level, 'warn');
});

test('the sheet: every concept with its audit, sizes, values, forms, contexts, its backgrounds from logo.json and the competitors', () => {
  const root = tree({
    'a.svg': clean,
    'b.svg': rough,
    'refs/rival.svg': clean.replace('#1a1a2e', '#ff0000'),
    'brand/logo.json': { versions: [{ name: 'primary', file: 'logo/p.svg', on: ['{color.brand.paper}', '#e8e2d4'] }] },
    'brand/tokens/brand.tokens.json': { color: { brand: { paper: { $value: '#f7f3ea' } } } },
  });
  const out = execFileSync(
    'node',
    [
      SCRIPT,
      'a.svg',
      'b.svg',
      '--names',
      'Sello,Origen',
      '--notes',
      'A seal of origin|The name drawn',
      '--brand',
      'brand',
      '--refs',
      'refs',
      '--grey',
      '-o',
      'sheet.html',
    ],
    { cwd: root, encoding: 'utf8' },
  );
  assert.match(out, /2 concept\(s\), 4 backgrounds, 1 competitor mark/);
  assert.match(out, /fail: Origen: live <text>/);
  const html = readFileSync(join(root, 'sheet.html'), 'utf8');
  for (const s of [
    '<h2>Sello</h2>',
    'A seal of origin',
    '16 px, real pixels',
    'reversed, white',
    'on color.brand.paper',
    'background:#f7f3ea',
    'on #e8e2d4',
    'squint',
    'rotated 180°',
    'round avatar',
    'Beside the competitors, same height, greyscale',
    'audit: nothing to fix',
  ])
    assert.ok(html.includes(s), s);
});

test('--trace: a logo redrawn from an image, over it at half opacity and side by side', () => {
  const root = tree({ 'a.svg': clean, 'original.png': Buffer.from('89504e470d0a1a0a', 'hex') });
  execFileSync('node', [SCRIPT, 'a.svg', '--trace', 'original.png', '-o', 'sheet.html'], { cwd: root });
  const html = readFileSync(join(root, 'sheet.html'), 'utf8');
  assert.ok(html.includes('Over the image it was redrawn from'));
  assert.ok(html.includes('data:image/png;base64,iVBORw0KGgo'));
  assert.ok(html.includes('the SVG over it, half opacity'));
});
