// The licenses of the packages the product ships (ARCH-32, DEC-65): a permissive one passes; any
// other needs a person's answer in `review.licenses` of workspace.yaml. Zero dependencies.
//
//   node scripts/check-licenses.ts [--root <dir>] [--from <pnpm-licenses.json>]
import { execSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { green, ROOT, red } from './lib.ts';

const args = process.argv.slice(2);
const value = (flag: string): string | null => (args.includes(flag) ? resolve(args[args.indexOf(flag) + 1]) : null);
const root = value('--root') ?? ROOT;
const PERMISSIVE = new Set(['MIT', 'MIT-0', 'Apache-2.0', 'BSD', 'BSD-2-Clause', 'BSD-3-Clause', '0BSD', 'ISC']);

/** Whether an SPDX expression can be met with permissive licenses only: every AND, any OR. */
export function permissive(expression: string): boolean {
  const tokens = String(expression).match(/\(|\)|[^\s()]+/g) ?? [];
  let i = 0;
  const atom = (): boolean => {
    if (tokens[i] === '(') {
      i++;
      const inner = or();
      if (tokens[i++] !== ')') i = Infinity;
      return inner;
    }
    return PERMISSIVE.has(tokens[i++]);
  };
  const and = (): boolean => {
    let ok = atom();
    while (tokens[i] === 'AND') {
      i++;
      ok = atom() && ok;
    }
    return ok;
  };
  const or = (): boolean => {
    let ok = and();
    while (tokens[i] === 'OR') {
      i++;
      ok = and() || ok;
    }
    return ok;
  };
  const ok = or();
  return ok && i === tokens.length; // anything left unread is not an expression we know
}

/** `review.licenses` of workspace.yaml: `"<package>": { license: <license>, why: <reason> }`. */
export function accepted(yaml: string): Map<string, string> {
  const out = new Map<string, string>();
  let section = '',
    inside = false;
  for (const line of yaml.split(/\r?\n/)) {
    if (/^\s*(#|$)/.test(line)) continue;
    const top = line.match(/^([\w-]+):/);
    if (top) {
      section = top[1];
      inside = false;
      continue;
    }
    if (section !== 'review') continue;
    if (/^ {2}\S/.test(line)) {
      inside = /^ {2}licenses:/.test(line);
      continue;
    }
    const row = inside && line.match(/^\s+(["']?)([^"'\s]+)\1:\s*\{\s*license:\s*(?:"([^"]+)"|([^,}]+?))\s*,\s*why:\s*(\S.*?)\s*\}\s*(#.*)?$/);
    if (row) out.set(row[2], row[3] ?? row[4]);
  }
  return out;
}

/** What `pnpm licenses` gives: the packages of each license. */
function installed(): Record<string, { name: string }[]> {
  const from = value('--from');
  if (from) return JSON.parse(readFileSync(from, 'utf8'));
  const out = execSync('pnpm licenses list --prod --json', {
    cwd: root,
    encoding: 'utf8',
    maxBuffer: 1 << 28,
    stdio: ['ignore', 'pipe', 'inherit'],
  }).trim();
  if (/^No licenses in packages found/i.test(out)) return {};
  return JSON.parse(out);
}

const file = join(root, 'workspace.yaml');
const decided = accepted(existsSync(file) ? readFileSync(file, 'utf8') : '');
let count = 0;
const asked: { name: string; license: string; was?: string }[] = [];
for (const [license, packages] of Object.entries(installed())) {
  for (const { name } of packages) {
    count++;
    if (!permissive(license) && decided.get(name) !== license) asked.push({ name, license, was: decided.get(name) });
  }
}

for (const { name, license, was } of asked) {
  console.log(red(`✗ ${name}: ${license}`) + (was ? ` (it was accepted as ${was})` : ''));
}
if (asked.length) {
  console.log(
    `\n${asked.length} package(s) with a license a person decides. Replace the package, or accept it in workspace.yaml:\n\nreview:\n  licenses:`,
  );
  for (const { name, license } of asked) console.log(`    "${name}": { license: "${license}", why: <reason> }`);
} else console.log(green(`✓ ${count} shipped package(s), every license permissive or accepted.`));
process.exit(asked.length ? 1 : 0);
