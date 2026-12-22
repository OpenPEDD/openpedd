// `pedd size`: the points of the product, or of what differs from --against (DEC-59).
import { readSpec, readUseCases, sizeChange } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { readWorkspace } from '../lib/workspace.js';
import { formatChange, formatSize } from '../points.js';
import { filesAt } from '../sources.js';
import type { Command, Io } from './command.js';
import { options, projectRoot, red } from './command.js';

function sizeCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts } = options(args, ['against', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const now = readUseCases(readSpec(readFiles(root), { root: ws.spec }));
  if (!opts.against) {
    out(opts.json ? JSON.stringify(now, null, 2) : formatSize(now));
    return 0;
  }
  const files = filesAt(root, opts.against, [ws.spec]);
  if (!files) {
    err(red(`✗ ${opts.against} is not a commit of this repository`));
    return 2;
  }
  const r = sizeChange(readUseCases(readSpec(files, { root: ws.spec })), now);
  out(opts.json ? JSON.stringify(r, null, 2) : formatChange(r, opts.against));
  return 0;
}

export const sizeCommand: Command = {
  name: 'size',
  usage: `  pedd size [--against <ref>] [--json] [--root <dir>]
      The points of the product, from its use cases: each one by its steps and other paths (1 to 3), one
      more when it has a sequence. --against: only what the change adds, changes or removes since <ref>.`,
  run: sizeCmd,
};
