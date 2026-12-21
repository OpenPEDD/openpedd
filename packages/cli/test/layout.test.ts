// Where the CLI's code goes, and what each part may import: lib/ is what every part uses and imports
// none of them; a command is a file of commands/, listed in its registry, and only cli.ts runs them.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { test } from 'node:test';
import { COMMANDS } from '../dist/commands/index.js';

const SRC = new URL('../src/', import.meta.url);
const importsOf = (path: string): string[] =>
  [...readFileSync(new URL(path, SRC), 'utf8').matchAll(/(?:from|import)\s*\(?\s*'(\.[^']+)'/g)].map((m) => m[1]);
const filesIn = (dir: string): string[] =>
  readdirSync(new URL(dir, SRC), { recursive: true, encoding: 'utf8' })
    .filter((f) => f.endsWith('.ts'))
    .map((f) => `${dir}${f}`);

test('lib/ imports only lib/', () => {
  const wrong = filesIn('lib/').flatMap((f) =>
    importsOf(f)
      .filter((i) => !i.startsWith('./'))
      .map((i) => `${f} → ${i}`),
  );
  assert.deepEqual(wrong, []);
});

test('only cli.ts and commands/ import a command', () => {
  const outside = filesIn('').filter((f) => f !== 'cli.ts' && !f.startsWith('commands/'));
  const wrong = outside.flatMap((f) =>
    importsOf(f)
      .filter((i) => /(^|\/)commands\//.test(i))
      .map((i) => `${f} → ${i}`),
  );
  assert.deepEqual(wrong, []);
});

test('each file of commands/ is a command in the registry, once', () => {
  const files = filesIn('commands/')
    .map((f) => f.replace(/^commands\/|\.ts$/g, ''))
    .filter((f) => f !== 'index' && f !== 'command')
    .sort();
  assert.deepEqual(COMMANDS.map((c) => c.name).sort(), files);
});
