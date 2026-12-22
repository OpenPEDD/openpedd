#!/usr/bin/env node
// A first sweep plan from the app's routes: every screen of the product, each in its default state,
// to compare the whole product against the base (ARCH-25). Each change then adds its screens' states
// and actions. Reads Next's app router (app/ or src/app/: page files, route groups dropped, parallel
// and intercepting routes skipped) and pages router (pages/, without _app, _document and api/). A
// route with a dynamic segment ([id]) needs a real value from the Test Data: it is listed under
// "pending", not swept. It writes nothing it cannot read: another router is reported as not run.
// Zero dependencies, Node 22.18+.
//
//   node plan-from-routes.ts <app dir> [--base-url http://localhost:<port>] [--out design-sweep.json]
//
// Source: OpenPEDD design skill, ARCH-25 v1.3.
import { existsSync, readdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join, relative, sep } from 'node:path';

const args = process.argv.slice(2);
const opt = (n: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const app = args.find((a, i) => !a.startsWith('--') && !['--base-url', '--out'].includes(args[i - 1]));
if (!app) {
  console.error('usage: node plan-from-routes.ts <app dir> [--base-url <url>] [--out design-sweep.json]');
  process.exit(2);
}

// The dev script's port, when the app's package.json says it (next dev -p 3002).
const pkg = existsSync(join(app, 'package.json')) ? JSON.parse(readFileSync(join(app, 'package.json'), 'utf8')) : {};
const port = (pkg.scripts?.dev ?? '').match(/(?:-p|--port)[\s=]+(\d+)/)?.[1] ?? '3000';
const baseUrl = opt('base-url') ?? `http://localhost:${port}`;

const PAGE = /^page\.(tsx|jsx|ts|js|mdx)$/;
const walk = (dir: string, out: string[] = []): string[] => {
  for (const n of readdirSync(dir).sort()) {
    if (n === 'node_modules' || n.startsWith('.')) continue;
    const f = join(dir, n);
    statSync(f).isDirectory() ? walk(f, out) : out.push(f);
  }
  return out;
};
const routes = new Set<string>();
for (const root of ['app', 'src/app'].map((d) => join(app, d)).filter(existsSync)) {
  for (const f of walk(root).filter((f) => PAGE.test(f.split(sep).pop()!))) {
    const parts = relative(root, f).split(sep).slice(0, -1);
    if (parts.some((p) => p.startsWith('@') || /^\(\.+\)/.test(p) || p.startsWith('_'))) continue;
    routes.add('/' + parts.filter((p) => !/^\(.*\)$/.test(p)).join('/'));
  }
}
for (const root of ['pages', 'src/pages'].map((d) => join(app, d)).filter(existsSync)) {
  for (const f of walk(root).filter((f) => /\.(tsx|jsx|ts|js|mdx)$/.test(f))) {
    const rel = relative(root, f).split(sep);
    if (rel[0] === 'api' || /^_(app|document|error)\./.test(rel.at(-1)!)) continue;
    rel[rel.length - 1] = rel.at(-1)!.replace(/\.\w+$/, '');
    if (rel.at(-1) === 'index') rel.pop();
    routes.add('/' + rel.join('/'));
  }
}
if (!routes.size) {
  console.error(`not run: no Next app or pages router under ${app}. Write the plan by hand: one screen per route, "states": ["default"].`);
  process.exit(3);
}

const nameOf = (r: string) =>
  r === '/'
    ? 'Home'
    : r
        .slice(1)
        .split('/')
        .join(' ')
        .replace(/[-_]/g, ' ')
        .replace(/^\w/, (c: string) => c.toUpperCase());
const all = [...routes].sort();
const plan = {
  baseUrl,
  contract: false,
  widths: [375, 1280],
  themes: ['light', 'dark'],
  screens: all.filter((r) => !r.includes('[')).map((route) => ({ name: nameOf(route), route, states: ['default'], keyboard: true })),
  pending: all
    .filter((r) => r.includes('['))
    .map((route) => ({ name: nameOf(route.replace(/\[+\.*(\w+)\]+/g, '$1')), route, needs: 'a real value from the Test Data for each [segment]' })),
};
const out = opt('out');
if (out) {
  writeFileSync(out, JSON.stringify(plan, null, 2) + '\n');
  console.log(`${plan.screens.length} screens, ${plan.pending.length} pending a real id · ${out}`);
} else console.log(JSON.stringify(plan, null, 2));
