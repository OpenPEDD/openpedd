// The template's check-workspace: the template itself passes, and each rule of ARCH-03 (tooling),
// broken one at a time on a copy, is reported with its fix.

import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

/** A parsed JSON file, as a case edits it. */
type Json = Record<string, any>;

const TEMPLATE = fileURLToPath(new URL('../../template', import.meta.url));
const SCRIPT = join(TEMPLATE, 'scripts', 'check-workspace.ts');

const copy = () => {
  const dir = mkdtempSync(join(tmpdir(), 'pedd-ws-'));
  cpSync(TEMPLATE, dir, { recursive: true, filter: (s) => !s.includes('node_modules') });
  return dir;
};
const run = (dir: string) => spawnSync('node', [SCRIPT, '--root', dir], { encoding: 'utf8' });
const edit = (dir: string, file: string, fn: (json: Json) => Json): void => {
  const p = join(dir, file);
  writeFileSync(p, JSON.stringify(fn(JSON.parse(readFileSync(p, 'utf8'))), null, 2));
};
const write = (dir: string, file: string, text: string): void => {
  mkdirSync(dirname(join(dir, file)), { recursive: true });
  writeFileSync(join(dir, file), text);
};
const app = (dir: string, extra: Json = {}): void => {
  write(
    dir,
    'apps/app/package.json',
    JSON.stringify({
      name: '@project/app',
      private: true,
      scripts: { dev: 'next dev', build: 'next build', lint: 'eslint .', 'check-types': 'tsc --noEmit' },
      dependencies: { '@project/ui': 'workspace:*', next: 'catalog:' },
      devDependencies: { '@project/typescript-config': 'workspace:*', '@project/eslint-config': 'workspace:*' },
      ...extra,
    }),
  );
  write(dir, 'apps/app/eslint.config.js', "import { nextJsConfig } from '@project/eslint-config/next-js';\nexport default nextJsConfig;\n");
};

test('the template follows its own conventions', () => {
  const r = run(TEMPLATE);
  assert.equal(r.status, 0, r.stdout);
});

const cases: [string, (d: string) => void, RegExp][] = [
  ['a root dependency', (d) => edit(d, 'package.json', (p) => ({ ...p, dependencies: { react: '^19' } })), /root has dependencies: react/],
  [
    'a root script that does the work itself',
    (d) => edit(d, 'package.json', (p) => ({ ...p, scripts: { ...p.scripts, build: 'tsc -b' } })),
    /"build" runs `tsc -b`/,
  ],
  ['pnpm not pinned', (d) => edit(d, 'package.json', (p) => ({ ...p, packageManager: undefined })), /pnpm is not pinned/],
  [
    'a nested workspace glob',
    (d) => write(d, 'pnpm-workspace.yaml', readFileSync(join(d, 'pnpm-workspace.yaml'), 'utf8').replace('apps/*', 'apps/**')),
    /packages are apps\/\*\*/,
  ],
  ['dev cached', (d) => edit(d, 'turbo.json', (t) => ({ ...t, tasks: { ...t.tasks, dev: {} } })), /dev is cached or not persistent/],
  [
    'a package outside the scope',
    (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, name: '@repo/ui' })),
    /named @repo\/ui. Name it @project\/ui/,
  ],
  [
    'a task under another name',
    (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, scripts: { lint: p.scripts.lint, typecheck: 'tsc --noEmit' } })),
    /a "typecheck" script. Call it "check-types"/,
  ],
  [
    'an internal package that builds',
    (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, scripts: { ...p.scripts, build: 'tsc' }, exports: { './*': './dist/*.js' } })),
    /exports its build[\s\S]*has a build/,
  ],
  ['a barrel', (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, exports: { '.': './src/index.ts' } })), /exports a barrel/],
  [
    'a shared dependency outside the catalog',
    (d) => {
      edit(d, 'packages/ui/package.json', (p) => ({ ...p, dependencies: { clsx: '^2.1.0' } }));
      edit(d, 'packages/i18n/package.json', (p) => ({ ...p, dependencies: { clsx: '^2.0.0' } }));
    },
    /clsx: 2 versions/,
  ],
  [
    'catalog: with no entry',
    (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, dependencies: { zod: 'catalog:' } })),
    /the catalog has no zod/,
  ],
  [
    'a workspace dependency by version',
    (d) => edit(d, 'packages/ui/package.json', (p) => ({ ...p, devDependencies: { ...p.devDependencies, '@project/typescript-config': '^0.0.0' } })),
    /"\^0.0.0". Write "workspace:\*"/,
  ],
  [
    'a tsconfig of its own',
    (d) => write(d, 'packages/ui/tsconfig.json', '{ "compilerOptions": { "strict": true }, "references": [{ "path": "../i18n" }] }'),
    /extends nothing[\s\S]*project references/,
  ],
  ['a root tsconfig', (d) => write(d, 'tsconfig.json', '{}'), /a root tsconfig/],
  [
    'an import into another package',
    (d) => write(d, 'packages/ui/src/locale.tsx', "import { locales } from '../../i18n/src/locales';\nexport const L = locales;\n"),
    /imports \.\.\/\.\.\/i18n\/src\/locales, outside its package/,
  ],
  [
    'an import it does not declare',
    (d) => write(d, 'packages/ui/src/locale.tsx', "import { locales } from '@project/i18n/locales';\nexport const L = locales;\n"),
    /imports @project\/i18n without declaring it/,
  ],
  [
    'an app that depends on an app',
    (d) => {
      app(d);
      write(
        d,
        'apps/landing/package.json',
        JSON.stringify({ name: '@project/landing', private: true, dependencies: { '@project/app': 'workspace:*' } }),
      );
    },
    /depends on the app @project\/app/,
  ],
  [
    'Tailwind without @source for ui',
    (d) => {
      app(d);
      write(d, 'apps/app/app/globals.css', '@import "tailwindcss";\n');
    },
    /uses Tailwind and @project\/ui without @source/,
  ],
  ['a package turbo.json that does not extend the root', (d) => write(d, 'packages/ui/turbo.json', '{ "tasks": {} }'), /does not extend the root/],
];
for (const [name, breakIt, expected] of cases) {
  test(`reports ${name}`, () => {
    const dir = copy();
    try {
      breakIt(dir);
      const r = run(dir);
      assert.equal(r.status, 1, r.stdout);
      assert.match(r.stdout, expected);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  });
}

test('an app with @source for ui passes', () => {
  const dir = copy();
  try {
    app(dir);
    write(dir, 'apps/app/app/globals.css', '@import "tailwindcss";\n@source "../../../packages/ui/src";\n');
    const r = run(dir);
    assert.equal(r.status, 0, r.stdout);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});
