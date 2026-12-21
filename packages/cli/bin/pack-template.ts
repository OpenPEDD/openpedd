#!/usr/bin/env node
// Before the package is packed: the repository's template/ goes inside it, so pedd init installs the
// template at this CLI's version, with no network (DEC-42). The copy is not committed.
import { cpSync, existsSync, readdirSync, renameSync, rmSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const from = fileURLToPath(new URL('../../../template', import.meta.url));
const to = fileURLToPath(new URL('../template', import.meta.url));
if (!existsSync(from)) {
  console.error(`no template at ${from}`);
  process.exit(1);
}
rmSync(to, { recursive: true, force: true });
cpSync(from, to, { recursive: true });
// npm and pnpm never pack a .gitignore: it travels as gitignore, and pedd init names it back.
const rename = (dir: string): void => {
  for (const n of readdirSync(dir)) {
    const f = join(dir, n);
    if (statSync(f).isDirectory()) rename(f);
    else if (n === '.gitignore') renameSync(f, join(dir, 'gitignore'));
  }
};
rename(to);
console.log(`template/ copied into the package from ${from}`);
