// brand-check on a packages/brand built in a temporary folder: one that passes, and one with a fault
// in each part (DEC-45, Brand Guidelines).

import assert from 'node:assert/strict';
import { execFileSync, spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { font, ico, png, tree } from './make.ts';

/** What a test reads of brand-check's --json. */
interface Report {
  checks: { name: string; status: string; findings: string[]; note?: string }[];
}

const SCRIPT = fileURLToPath(new URL('../scripts/brand-check.ts', import.meta.url));
const OFL = font('This Font Software is licensed under the SIL Open Font License, Version 1.1.', 'https://openfontlicense.org');
const svg = (fill: string, title = true): string =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 40">${title ? '<title>Acme</title>' : ''}<path fill="${fill}" d="M0 0h100v40H0z"/></svg>`;

function brand({ bad = false } = {}) {
  return tree({
    'brand/logo.json': {
      unit: 'the height of the symbol',
      clearSpace: 1,
      minimum: { px: 24, mm: 8 },
      misuse: ['stretched', 'recolored'],
      versions: [
        { name: 'primary', file: 'logo/primary.svg', on: ['{color.brand.paper}', '#ffffff'] },
        ...(bad ? [{ name: 'pale', file: 'logo/pale.svg', on: ['{color.brand.paper}'] }] : []),
      ],
    },
    'brand/logo/primary.svg': svg('#1a1a2e'),
    'brand/logo/pale.svg': svg('#f4f4f4', false),
    'brand/tokens/brand.tokens.json': {
      color: {
        $type: 'color',
        brand: {
          ink: { $value: '#1a1a2e' },
          paper: { $value: '#ffffff' },
          accent: { $value: bad ? '#ff2a00' : '#ff5a1f' },
          kraft: { $value: '#b08d57', $description: 'Packaging only, printed', $extensions: { 'org.openpedd': { uiStep: 'none' } } },
        },
      },
    },
    'ui/theme.css': ':root { --brand-9: #ff5a1f; --gray-12: #1a1a2e; --gray-1: #ffffff; }',
    'brand/icons/icon.svg': svg('#1a1a2e'),
    'brand/icons/favicon.ico': ico(32),
    'brand/icons/apple-touch-icon.png': png(180, 180, { hole: bad }),
    'brand/icons/icon-192.png': png(192, 192),
    'brand/icons/icon-512.png': png(512, 512),
    'brand/icons/maskable-512.png': png(512, 512),
    'brand/icons/site.webmanifest': {
      name: 'Acme',
      theme_color: '#1a1a2e',
      icons: [
        { src: 'icon-192.png', sizes: '192x192', type: 'image/png' },
        { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
        { src: 'maskable-512.png', sizes: '512x512', type: 'image/png', purpose: bad ? 'any maskable' : 'maskable' },
      ],
    },
    'brand/og/share.png': bad ? png(1200, 600) : png(1200, 630),
    'brand/fonts/acme-sans.ttf': OFL,
    'brand/fonts.json': [
      {
        family: 'Acme Sans',
        roles: ['display', 'text'],
        license: bad ? 'Proprietary' : 'OFL-1.1',
        source: 'Google Fonts',
        selfHosted: true,
        files: ['fonts/acme-sans.ttf'],
      },
    ],
    'app/fonts/stray.woff2': 'not a font',
    'brand/DESIGN.md': `---\nname: Acme\ncolors:\n  ink: "#1a1a2e"\n  accent: "#ff5a1f"\n${bad ? '  rogue: "#123456"\n' : ''}---\n\n## Overview\n`,
  });
}
const run = (root: string, ...extra: string[]): Report =>
  JSON.parse(execFileSync('node', [SCRIPT, join(root, 'brand'), '--ui', join(root, 'ui/theme.css'), ...extra, '--json'], { encoding: 'utf8' }));
const by = (r: Report) => Object.fromEntries(r.checks.map((c) => [c.name, c]));

test('a brand that keeps its guidelines passes every check, and --fail exits 0', () => {
  const root = brand();
  const checks = by(run(root));
  for (const [name, c] of Object.entries(checks)) assert.equal(c.status, 'passed', `${name}: ${c.findings.join('; ')}`);
  assert.match(checks['brand colors in the UI'].note!, /color\.brand\.accent #ff5a1f = --brand-9/);
  assert.equal(spawnSync('node', [SCRIPT, join(root, 'brand'), '--ui', join(root, 'ui/theme.css'), '--fail']).status, 0);
});

test('each part reports its fault, and --fail exits 1', () => {
  const root = brand({ bad: true });
  const c = by(run(root, '--fonts-in', join(root, 'app/fonts')));
  const all = (name: string): string => c[name].findings.join('\n');
  assert.match(all('logo'), /pale: no <title>/);
  assert.match(all('logo'), /pale on \{color\.brand\.paper\}: 1\.\d+:1 at best, under 3:1/);
  assert.match(all('logo'), /#f4f4f4 is 1\.\d+:1, it disappears/);
  assert.match(all('brand colors in the UI'), /color\.brand\.accent #ff2a00: no UI step holds it; the nearest is --brand-9/);
  assert.doesNotMatch(all('brand colors in the UI'), /kraft/, 'a color marked uiStep none with its reason is not a fault');
  assert.match(all('icons'), /apple-touch-icon\.png has transparent pixels/);
  assert.match(all('icons'), /"any maskable"/);
  assert.match(all('icons'), /no maskable icon of its own/);
  assert.match(all('share image'), /share\.png is 1200×600: 1200×630/);
  assert.match(all('fonts'), /fonts\.json says Proprietary, acme-sans\.ttf says "This Font Software is licensed under the SIL Open Font License/);
  assert.match(all('fonts'), /stray\.woff2 is in use and not in fonts\.json/);
  assert.match(all('DESIGN.md'), /colors\.rogue #123456 is not a token's/);
  assert.equal(spawnSync('node', [SCRIPT, join(root, 'brand'), '--ui', join(root, 'ui/theme.css'), '--fail']).status, 1);
});

test('without --ui the brand colors are reported as not run, never as passed', () => {
  const root = brand();
  const c = by(JSON.parse(execFileSync('node', [SCRIPT, join(root, 'brand'), '--json'], { encoding: 'utf8' })));
  assert.equal(c['brand colors in the UI'].status, 'not run');
});

test('a folder with nothing of the brand fails each part that is required', () => {
  const root = tree({ 'brand/README.md': '# empty' });
  const c = by(JSON.parse(execFileSync('node', [SCRIPT, join(root, 'brand'), '--json'], { encoding: 'utf8' })));
  for (const name of ['logo', 'brand colors', 'icons', 'fonts']) assert.equal(c[name].status, 'failed', name);
  assert.equal(c['share image'].status, 'not run');
});
