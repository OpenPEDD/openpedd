// scan-brand over a small app: every touchpoint a rebrand must change (the brand, a rebrand).

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ico, tree } from './make.ts';

/** What a test reads of scan-brand's --json. */
interface Report {
  found: Record<string, { total: number; items: { at: string; value: string }[] }>;
}

const SCRIPT = fileURLToPath(new URL('../scripts/scan-brand.ts', import.meta.url));
const root = tree({
  'app/app/favicon.ico': ico(32),
  'app/app/layout.tsx': `import { Inter } from 'next/font/google';\nexport const metadata = { themeColor: '#ff5a1f', openGraph: { images: ['/og.png'] } };\nexport default function L({ children }) { return <html><body><Logo />{children}</body></html>; }\n`,
  'app/components/logo.tsx': 'export function Logo() { return <svg />; }\n',
  'app/public/logo-old.svg': '<svg/>',
  'app/public/site.webmanifest': '{"icons":[]}',
  'app/styles/page.css': '.hero { background: #FF5A1F; color: #222222; }\n',
  'app/styles/theme.css': ':root { --brand-9: #ff5a1f; }\n',
  'app/messages/es.json': '{ "a": "Bienvenido a Acme Cloud", "b": "acme cloud te avisa", "c": "AcmeCloud" }\n',
  'app/emails/welcome.tsx': "import { Html } from '@react-email/components';\n",
  'app/docs/deck.pdf': '%PDF-1.4',
  'app/app/head.html': '<link rel="stylesheet" href="https://use.typekit.net/abc.css">\n',
  'brand/tokens/brand.tokens.json': { color: { $type: 'color', brand: { accent: { $value: '#ff5a1f' } } } },
});
const r: Report = JSON.parse(
  execFileSync('node', [SCRIPT, 'app', '--name', 'Acme Cloud', '--brand', 'brand', '--json'], { cwd: root, encoding: 'utf8' }),
);
const values = (k: string): string => r.found[k].items.map((i) => `${i.at} ${i.value}`).join('\n');

test('icons, manifests and the head tags that name them', () => {
  assert.match(values('icons'), /app\/app\/favicon\.ico/);
  assert.match(values('icons'), /site\.webmanifest/);
  assert.match(values('head'), /layout\.tsx:2 .*themeColor/);
});

test('logo files and logo components', () => {
  assert.match(values('logos'), /public\/logo-old\.svg/);
  assert.match(values('logos'), /components\/logo\.tsx:1/);
  assert.match(values('logos'), /layout\.tsx:3/);
});

test('fonts: next/font, and Adobe Fonts flagged', () => {
  assert.match(values('fonts'), /next\/font\/google: Inter/);
  assert.match(values('fonts'), /Adobe Fonts: may not be self-hosted/);
});

test('the brand color written outside token files, in any case; a token file is not reported', () => {
  assert.deepEqual(
    r.found.colors.items.map((i) => i.at),
    ['app/app/layout.tsx:2', 'app/styles/page.css:1'],
  );
});

test('the name spelled another way, never its right spelling', () => {
  assert.deepEqual(
    r.found.name.items.map((i) => i.value),
    ['acme cloud', 'AcmeCloud'],
  );
});

test('email templates and documents', () => {
  assert.match(values('email'), /emails\/welcome\.tsx/);
  assert.match(values('documents'), /docs\/deck\.pdf/);
});
