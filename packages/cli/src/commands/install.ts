// `pedd install`: the skills and agents into .claude/.
import { resolve } from 'node:path';
import { install } from '../install.js';
import type { Command, Io } from './command.js';
import { green, options, yellow } from './command.js';

function installCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['from', 'root'], ['link', 'force']);
  const r = install({ root: resolve(cwd, opts.root || '.'), from: opts.from, link: opts.link, force: opts.force });
  for (const it of r.items) out(`${it.result.startsWith('kept') ? yellow('!') : green('✓')} ${it.kind} ${it.name}: ${it.result}`);
  const n = (k: string) => r.items.filter((i) => i.kind === k && !i.result.startsWith('kept')).length;
  out(
    `\n${n('skill')} skills and ${n('agent')} agents in ${resolve(r.root, '.claude')}, from ${r.source}${r.link ? " (linked: they follow that checkout's branch)" : ''}.`,
  );
  out(yellow('Not run: the permission rules, the read hook and the MCP are not installed yet.'));
  return r.items.some((i) => i.result.startsWith('kept')) ? 1 : 0;
}

export const installCommand: Command = {
  name: 'install',
  usage: `  pedd install [--from <OpenPEDD checkout>] [--link] [--force] [--root <dir>]
      The skills and agents into .claude/skills and .claude/agents: from the OpenPEDD checkout this pedd
      runs from, or --from another. --link links them instead of copying, to try work not merged yet.
      A folder of the same name that is not OpenPEDD's is kept, unless --force. The permission rules,
      the read hook and the MCP are not installed yet.`,
  run: installCmd,
};
