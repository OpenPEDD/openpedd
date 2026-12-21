// The monorepo's tooling (ARCH-03, DEC-41): pnpm and Turborepo, the same tasks in every package,
// internal packages read from their source by subpath exports, the shared configs extended, one
// version per dependency in the catalog, and no import that reaches into another package. Each
// problem says what to change. Zero dependencies.
//
//   node scripts/check-workspace.ts [--root <dir>]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve, sep } from 'node:path';
import { green, ROOT, red } from './lib.ts';

/** What is read of a package.json. */
interface PackageJson {
  name?: string;
  private?: boolean;
  packageManager?: string;
  main?: string;
  publishConfig?: unknown;
  scripts?: Record<string, string>;
  exports?: string | Record<string, string | Record<string, string> | null>;
  dependencies?: Record<string, string>;
  devDependencies?: Record<string, string>;
  peerDependencies?: Record<string, string>;
}
/** What is read of a turbo.json. */
interface TurboJson {
  extends?: string[];
  tasks?: Record<string, { dependsOn?: string[]; cache?: boolean; persistent?: boolean }>;
}
/** What is read of a tsconfig.json. */
interface TsConfig {
  extends?: string | string[];
  references?: unknown[];
  compilerOptions?: { composite?: boolean };
}
interface Problem {
  where: string;
  what: string;
  fix: string;
}

const args = process.argv.slice(2);
const root = args.includes('--root') ? resolve(args[args.indexOf('--root') + 1]) : ROOT;
const TASKS = ['dev', 'build', 'lint', 'check-types', 'test'];
const ALIASES: Record<string, string> = {
  typecheck: 'check-types',
  'type-check': 'check-types',
  types: 'check-types',
  tsc: 'check-types',
  'lint:check': 'lint',
  start: 'dev',
};
const CODE = /\.(ts|tsx|js|jsx|mjs|mts|cts)$/;
const SKIP = new Set(['node_modules', 'dist', '.next', '.turbo', 'storybook-static', 'coverage']);

const problems: Problem[] = [];
const fail = (where: string, what: string, fix: string) => problems.push({ where, what, fix });
const json = <T>(path: string): T | null => {
  try {
    return JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    fail(relative(root, path), `is not valid JSON (${(e as Error).message})`, 'fix the file');
    return null;
  }
};
const walk = (dir: string, out: string[] = []): string[] => {
  if (!existsSync(dir)) return out;
  for (const n of readdirSync(dir)) {
    if (SKIP.has(n)) continue;
    const f = join(dir, n);
    statSync(f).isDirectory() ? walk(f, out) : out.push(f);
  }
  return out;
};
const rel = (p: string): string => relative(root, p).split(sep).join('/');

// ---- the root ------------------------------------------------------------------------------
const rootPkg = existsSync(join(root, 'package.json')) ? json<PackageJson>(join(root, 'package.json')) : null;
if (!rootPkg) {
  console.log(red('✗ no package.json at the root'));
  process.exit(1);
}
const scope = `@${rootPkg.name}/`;
if (rootPkg.private !== true) fail('package.json', 'the root is not private', 'add "private": true');
if (!/^pnpm@\d+\.\d+\.\d+/.test(rootPkg.packageManager ?? ''))
  fail('package.json', 'pnpm is not pinned', 'add "packageManager": "pnpm@<exact version>"');
if (Object.keys(rootPkg.dependencies ?? {}).length)
  fail(
    'package.json',
    `the root has dependencies: ${Object.keys(rootPkg.dependencies!).join(', ')}`,
    'move each to the package that uses it; the root keeps only devDependencies for its tooling',
  );
for (const t of TASKS) {
  const s = rootPkg.scripts?.[t];
  if (!s) fail('package.json', `no "${t}" script`, `add "${t}": "turbo run ${t}"`);
  else if (s.trim() !== `turbo run ${t}`) fail('package.json', `"${t}" runs \`${s}\``, `the root only delegates: "turbo run ${t}"`);
}
if (existsSync(join(root, 'package-lock.json')) || existsSync(join(root, 'yarn.lock')))
  fail('package-lock.json · yarn.lock', "another package manager's lockfile", 'delete it; pnpm-lock.yaml is the one');
if (existsSync(join(root, 'tsconfig.json')))
  fail('tsconfig.json', 'a root tsconfig', 'delete it: each package has its own, extending the shared config');

// ---- pnpm-workspace.yaml: the globs and the catalog -----------------------------------------
const catalog = new Set<string>();
const wsFile = join(root, 'pnpm-workspace.yaml');
if (!existsSync(wsFile)) fail('pnpm-workspace.yaml', 'missing', 'add it with packages: [apps/*, packages/*] and the catalog');
else {
  let section = null;
  const globs = [];
  for (const line of readFileSync(wsFile, 'utf8').split('\n')) {
    const top = line.match(/^([\w-]+):/);
    if (top) {
      section = top[1];
      continue;
    }
    if (section === 'packages') {
      const g = line.match(/^\s+-\s+['"]?([^'"#\s]+)/);
      if (g) globs.push(g[1]);
    }
    if (section === 'catalog') {
      const k = line.match(/^\s{2}['"]?([^'":#\s]+)['"]?\s*:/);
      if (k) catalog.add(k[1]);
    }
  }
  if (globs.join() !== 'apps/*,packages/*')
    fail('pnpm-workspace.yaml', `packages are ${globs.join(', ') || 'none'}`, 'list exactly apps/* and packages/*: one level, no **');
}

// ---- turbo.json ------------------------------------------------------------------------------
const turboFile = join(root, 'turbo.json');
const turbo = existsSync(turboFile) ? json<TurboJson>(turboFile) : null;
if (!turbo) fail('turbo.json', 'missing', 'add it with the tasks dev, build, lint, check-types and test');
if (turbo) {
  const tasks = turbo.tasks ?? {};
  for (const t of TASKS) if (!tasks[t]) fail('turbo.json', `no "${t}" task`, `add it under "tasks"`);
  if (tasks.build && !(tasks.build.dependsOn ?? []).includes('^build'))
    fail('turbo.json', 'build does not wait for its dependencies', 'set "dependsOn": ["^build"]');
  if (tasks.dev && (tasks.dev.cache !== false || tasks.dev.persistent !== true))
    fail('turbo.json', 'dev is cached or not persistent', 'set "cache": false, "persistent": true');
}

// ---- every package ---------------------------------------------------------------------------
const pkgs = [];
for (const group of ['apps', 'packages']) {
  const dir = join(root, group);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).sort()) {
    const path = join(dir, name);
    if (!statSync(path).isDirectory()) continue;
    if (!existsSync(join(path, 'package.json'))) {
      if (walk(path).some((f) => CODE.test(f))) fail(`${group}/${name}`, 'code with no package.json', 'add its package.json');
      continue;
    }
    const pkg = json<PackageJson>(join(path, 'package.json'));
    if (pkg) pkgs.push({ group, folder: name, path, pkg, at: `${group}/${name}/package.json` });
  }
}
const names = new Map(pkgs.map((p) => [p.pkg.name, p]));
const used = new Map<string, Map<string, (string | undefined)[]>>(); // outside dependency → Map(spec → [packages])

for (const p of pkgs) {
  const { pkg, at, group, folder, path } = p;
  const published = Boolean(pkg.publishConfig);
  const isConfig = /-config$/.test(folder);
  const sources = walk(path).filter(
    (f) => CODE.test(f) && !/\.d\.ts$/.test(f) && !/(eslint|prettier|next|postcss|tailwind|vitest|vite|playwright)\.config\./.test(f),
  );
  const tsFiles = walk(path).filter((f) => /\.(ts|tsx)$/.test(f));

  if (pkg.name !== `${scope}${folder}`) fail(at, `named ${pkg.name}`, `name it ${scope}${folder}`);
  if (pkg.private !== true && !published) fail(at, 'not private', 'add "private": true (or a publishConfig, when it goes to a registry)');

  const scripts = pkg.scripts ?? {};
  for (const [s, _cmd] of Object.entries(scripts))
    if (ALIASES[s]) fail(at, `a "${s}" script`, `call it "${ALIASES[s]}": every package uses the same task names`);
  if (!isConfig && tsFiles.length && !scripts['check-types']) fail(at, 'TypeScript and no "check-types"', 'add "check-types": "tsc --noEmit"');
  if (!isConfig && sources.length && !scripts.lint) fail(at, 'code and no "lint"', 'add "lint": "eslint . --max-warnings 0"');

  // Internal packages: subpath exports at the source, no build. Published ones compile.
  if (group === 'packages' && !isConfig) {
    const exp = pkg.exports;
    if (!exp || typeof exp !== 'object') fail(at, 'no exports map', 'add "exports" by subpath ("./button": "./src/button.tsx")');
    else {
      const targets = Object.entries(exp).flatMap(([k, v]) =>
        typeof v === 'string'
          ? [[k, v]]
          : Object.values(v ?? {})
              .filter((x) => typeof x === 'string')
              .map((x) => [k, x]),
      );
      if (exp['.'] && /(^|\/)index\.(ts|tsx|js)$/.test(typeof exp['.'] === 'string' ? exp['.'] : (exp['.'].default ?? '')))
        fail(at, '"." exports a barrel (index)', 'export each piece by its subpath instead');
      if (!published && targets.some(([, t]) => /^\.\/dist\//.test(t)))
        fail(at, 'an internal package exports its build', 'point exports at the source (./src/…): it is read from its source');
      if (!published && scripts.build)
        fail(at, 'an internal package has a build', 'remove "build": the apps read its source; only a published package compiles');
      if (published && !scripts.build) fail(at, 'a published package has no build', 'add "build": "tsc" to dist/');
    }
    if (pkg.main && !pkg.exports) fail(at, '"main" and no exports', 'replace "main" with an exports map');
  }

  // Dependencies: workspace:* inside, catalog: outside when shared.
  for (const field of ['dependencies', 'devDependencies', 'peerDependencies'] as const) {
    for (const [dep, spec] of Object.entries(pkg[field] ?? {})) {
      if (names.has(dep) || dep.startsWith(scope)) {
        if (!names.has(dep)) fail(at, `depends on ${dep}, which is not in the workspace`, 'remove it, or add the package');
        else if (field !== 'peerDependencies' && spec !== 'workspace:*') fail(at, `${dep} is "${spec}"`, 'write "workspace:*"');
        if (names.get(dep)?.group === 'apps') fail(at, `depends on the app ${dep}`, 'move what both need to a package in packages/');
        continue;
      }
      if (field === 'peerDependencies') continue;
      if (spec.startsWith('catalog:') && !catalog.has(dep))
        fail(at, `${dep} is "catalog:" but the catalog has no ${dep}`, `add ${dep} to the catalog in pnpm-workspace.yaml`);
      const m = used.get(dep) ?? new Map();
      m.set(spec, [...(m.get(spec) ?? []), pkg.name]);
      used.set(dep, m);
    }
  }

  // Configs: each package extends the shared ones.
  if (!isConfig && tsFiles.length) {
    const tsconfig = join(path, 'tsconfig.json');
    if (!existsSync(tsconfig))
      fail(
        `${group}/${folder}`,
        'TypeScript and no tsconfig.json',
        `add one that extends ${scope}typescript-config/<base | nextjs | react-library>.json`,
      );
    else {
      const t = json<TsConfig>(tsconfig);
      if (t && !String(t.extends ?? '').startsWith(`${scope}typescript-config/`))
        fail(
          `${group}/${folder}/tsconfig.json`,
          `extends ${t.extends ?? 'nothing'}`,
          `extend ${scope}typescript-config/<base | nextjs | react-library>.json`,
        );
      if (t?.references || t?.compilerOptions?.composite)
        fail(`${group}/${folder}/tsconfig.json`, 'project references', 'remove references and composite: turbo orders the packages');
    }
  }
  if (!isConfig && /\beslint\b/.test(scripts.lint ?? '')) {
    const cfg = ['eslint.config.js', 'eslint.config.mjs', 'eslint.config.ts'].map((f) => join(path, f)).find(existsSync);
    if (!cfg) fail(`${group}/${folder}`, 'lints with no eslint.config.js', `add one that exports ${scope}eslint-config's config`);
    else if (!readFileSync(cfg, 'utf8').includes(`${scope}eslint-config`))
      fail(rel(cfg), `does not use ${scope}eslint-config`, 'import the shared config, and add to it only what this package needs');
  }
  if (existsSync(join(path, 'turbo.json'))) {
    const t = json<TurboJson>(join(path, 'turbo.json'));
    if (t && JSON.stringify(t.extends) !== '["//"]')
      fail(`${group}/${folder}/turbo.json`, 'does not extend the root', 'start it with "extends": ["//"]');
  }

  // Imports: never a path into another package, never a workspace package it does not declare.
  const declared = new Set((['dependencies', 'devDependencies', 'peerDependencies'] as const).flatMap((f) => Object.keys(pkg[f] ?? {})));
  for (const f of sources) {
    const text = readFileSync(f, 'utf8');
    for (const m of text.matchAll(/(?:from\s+|import\s*\(\s*|require\(\s*|import\s+)['"]([^'"]+)['"]/g)) {
      const spec = m[1];
      if (spec.startsWith('.')) {
        const target = resolve(dirname(f), spec);
        if (relative(path, target).startsWith('..'))
          fail(rel(f), `imports ${spec}, outside its package`, 'import the other package by its name and subpath export');
      } else if (spec.startsWith(scope)) {
        const dep = spec.split('/').slice(0, 2).join('/');
        if (!declared.has(dep)) fail(rel(f), `imports ${dep} without declaring it`, `add "${dep}": "workspace:*" to ${at}`);
      }
    }
  }
  // An app that styles with Tailwind and reads the ui package's source registers it.
  if (group === 'apps' && declared.has(`${scope}ui`)) {
    const css = walk(path).filter((f) => f.endsWith('.css') && /@import\s+['"]tailwindcss['"]/.test(readFileSync(f, 'utf8')));
    for (const f of css)
      if (!/@source\s+['"][^'"]*packages\/ui/.test(readFileSync(f, 'utf8')))
        fail(rel(f), `uses Tailwind and ${scope}ui without @source`, 'add @source "../../../packages/ui/src" (the path from this file)');
  }
}

// One version per outside dependency: shared ones go through the catalog.
for (const [dep, specs] of used) {
  const users = [...specs.values()].flat();
  if (specs.size > 1)
    fail(
      dep,
      `${specs.size} versions: ${[...specs].map(([s, u]) => `${s} in ${u.join(', ')}`).join('; ')}`,
      `put ${dep} in the catalog and write "catalog:" in each`,
    );
  else if (users.length > 1 && !specs.has('catalog:') && ![...specs.keys()][0].startsWith('catalog:'))
    fail(dep, `used by ${users.join(', ')} at "${[...specs.keys()][0]}"`, `put ${dep} in the catalog and write "catalog:" in each`);
}

if (problems.length) {
  for (const p of problems) console.log(red(`✗ ${p.where}: ${p.what}. ${p.fix[0].toUpperCase()}${p.fix.slice(1)}.`));
  console.log(red(`${problems.length} workspace problem(s) (ARCH-03).`));
  process.exitCode = 1;
} else console.log(green(`✓ The workspace follows its conventions: ${pkgs.length} packages, ${catalog.size} versions in the catalog.`));
