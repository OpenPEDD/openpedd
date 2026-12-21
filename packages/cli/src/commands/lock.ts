// `pedd lock`: the test files that name a criterion, with their hash, in tests.lock (DEC-50).
import { writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { LOCK, lockTests, readLock, testFiles } from '../checks/index.js';
import { readWorkspace } from '../lib/workspace.js';
import type { Command, Io } from './command.js';
import { green, options, yellow } from './command.js';

function lockCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['root']);
  const root = resolve(cwd, opts.root || '.');
  const ws = readWorkspace(root);
  const model = readSpec(readFiles(root), { root: ws.spec });
  const { text, added, changed } = lockTests(model, testFiles(root), readLock(root));
  writeFileSync(join(root, LOCK), text);
  for (const p of added) out(green(`+ ${p}`));
  for (const p of changed) out(yellow(`~ ${p}: changed since it was locked; list it in the PR's Spec section`));
  out(`${LOCK}: ${text.split('\n').filter(Boolean).length} test file(s) locked${added.length || changed.length ? '' : ', nothing new'}`);
  return 0;
}

export const lockCommand: Command = {
  name: 'lock',
  usage: `  pedd lock [--root <dir>]
      At the end of build·tests: every test file that names a criterion, with its hash, in tests.lock.
      The session that writes the code cannot change them (DEC-50). Again after a deviation approved.`,
  run: lockCmd,
};
