#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from 'node:fs';
import { createServer } from 'node:http';
// The catalog's stories run with axe, from a static Storybook build, for a project with no story test
// runner (addon-vitest is the one to propose). Serves the build, reads its index.json, opens each
// story's iframe in each set of globals the catalog switches (its theme, a scheme of its own), waits
// for the story to draw, and runs axe at WCAG 2.2 AA on it. It measures; it decides nothing.
//
//   npx storybook build -o <out>   (once)
//   node axe-stories.ts <storybook-static> [--prefix button-,dialog-] [--globals theme:light]
//                        [--globals theme:dark]... [--fail] [--json] [--chromium <path>]
//
// Each --globals is one run, written as Storybook's URL writes it (theme:dark;scheme:dark). Without
// one, each story runs once with its defaults. --prefix keeps the stories whose id starts with one of
// them (the pieces a change touched). Run from the project's root, which has playwright and
// @axe-core/playwright. Source: OpenPEDD design skill, ARCH-25 v1.3, WCAG 2.2, MKT-06 v1.1.
import { createRequire } from 'node:module';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve } from 'node:path';

const args = process.argv.slice(2);
const many = (n: string): string[] => args.flatMap((a, i) => (a === `--${n}` ? [args[i + 1]] : []));
const VALUED = new Set(['--prefix', '--globals', '--chromium']);
const dir = args.find((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (!dir) {
  console.error('usage: node axe-stories.ts <storybook-static> [--prefix a-,b-] [--globals theme:dark]... [--fail] [--json]');
  process.exit(2);
}
const root = resolve(dir);
const indexFile = ['index.json', 'stories.json'].map((f) => join(root, f)).find(existsSync);
if (!indexFile) {
  console.error(`not run: no index.json in ${root}. Build the catalog first: npx storybook build -o ${dir}`);
  process.exit(3);
}

const requires = [createRequire(join(process.cwd(), 'noop.js')), createRequire(import.meta.url)];
const load = (n: string) => {
  for (const r of requires) {
    try {
      return r(n);
    } catch {}
  }
  return null;
};
const pw = load('playwright') ?? load('playwright-core');
const axeModule = load('@axe-core/playwright');
const AxeBuilder = axeModule?.default ?? axeModule?.AxeBuilder;
if (!pw || !AxeBuilder) {
  console.error(`not run: ${!pw ? 'playwright' : '@axe-core/playwright'} is not installed in this project`);
  process.exit(3);
}

const index = JSON.parse(readFileSync(indexFile, 'utf8'));
const prefixes = many('prefix')
  .flatMap((p) => p.split(','))
  .filter(Boolean);
interface StoryEntry {
  id: string;
  title: string;
  name: string;
  type?: string;
}
const stories = Object.values<StoryEntry>(index.entries ?? index.stories ?? {}).filter(
  (e) => (e.type ?? 'story') === 'story' && (!prefixes.length || prefixes.some((p) => e.id.startsWith(p))),
);
const globalSets = many('globals').length ? many('globals') : [''];

const TYPES: Record<string, string> = {
  '.html': 'text/html',
  '.js': 'text/javascript',
  '.mjs': 'text/javascript',
  '.css': 'text/css',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
};
const server = createServer((rq, rs) => {
  const path = normalize(decodeURIComponent(new URL(rq.url!, 'http://x').pathname)).replace(/^(\.\.[/\\])+/, '');
  let file = join(root, path);
  if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
  if (!file.startsWith(root) || !existsSync(file)) {
    rs.writeHead(404);
    rs.end();
    return;
  }
  rs.writeHead(200, { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' });
  rs.end(readFileSync(file));
});
await new Promise<void>((ok) => server.listen(0, '127.0.0.1', ok));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const chromium = many('chromium')[0] ?? process.env.PEDD_CHROMIUM;
const browser = await pw.chromium.launch(chromium ? { executablePath: chromium } : {});
interface Row {
  id: string;
  title: string;
  globals: string;
  violations?: { id: string; impact: string; nodes: number; help: string }[];
  error?: string;
}
const rows: Row[] = [];
for (const story of stories) {
  for (const globals of globalSets) {
    const context = await browser.newContext({ viewport: { width: 1024, height: 768 } }),
      page = await context.newPage();
    const url = `${base}/iframe.html?id=${encodeURIComponent(story.id)}&viewMode=story${globals ? `&globals=${encodeURIComponent(globals)}` : ''}`;
    const row: Row = { id: story.id, title: `${story.title} · ${story.name}`, globals: globals || 'default' };
    try {
      await page.goto(url, { waitUntil: 'load', timeout: 30000 });
      await page.waitForFunction(
        () => {
          const r = document.querySelector('#storybook-root, #root');
          return r && r.childElementCount > 0;
        },
        null,
        { timeout: 15000 },
      );
      await page.waitForLoadState('networkidle', { timeout: 10000 }).catch(() => {});
      const root = (await page.$('#storybook-root')) ? '#storybook-root' : '#root';
      const axe = await new AxeBuilder({ page }).include(root).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
      row.violations = axe.violations.map((v: { id: string; impact: string; nodes: unknown[]; help: string }) => ({
        id: v.id,
        impact: v.impact,
        nodes: v.nodes.length,
        help: v.help,
      }));
    } catch (e) {
      row.error = `not run: ${(e as Error).message.split('\n')[0]}`;
    }
    rows.push(row);
    await context.close();
  }
}
await browser.close();
server.close();

const failing = rows.filter((r) => r.violations?.length),
  notRun = rows.filter((r) => r.error);
if (args.includes('--json'))
  console.log(JSON.stringify({ stories: stories.length, globals: globalSets, failing: failing.length, notRun: notRun.length, rows }));
else {
  console.log(
    `# Stories with axe\n\n${stories.length} stories × ${globalSets.length} set(s) of globals (${globalSets.map((g) => g || 'default').join(', ')}) · ${failing.length} failing · ${notRun.length} not run\n`,
  );
  console.log('| Story | Globals | Rules failing |\n|---|---|---|');
  for (const r of rows)
    console.log(
      `| ${r.title} (\`${r.id}\`) | ${r.globals} | ${r.error ?? (r.violations!.length ? r.violations!.map((v) => `${v.id} ×${v.nodes}`).join(', ') : '0')} |`,
    );
}
if (args.includes('--fail') && (failing.length || notRun.length)) process.exitCode = 1;
