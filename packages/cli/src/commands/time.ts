// `pedd time`: the hours of people, from the messages each typed.
import { readWorkspace } from '../lib/workspace.js';
import { readEvents } from '../steps.js';
import { rolesByEmail, teamOf } from '../team.js';
import { formatTime, humanTime } from '../time.js';
import type { Command, Io } from './command.js';
import { options, projectRoot } from './command.js';

function timeCmd(args: string[], { cwd, out }: Io): number {
  const { opts } = options(args, ['change', 'prd', 'since', 'until', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const catalog: Record<string, unknown> = ws.data.pieces && typeof ws.data.pieces === 'object' ? ws.data.pieces : {};
  const roles = rolesByEmail(teamOf(ws.data.team));
  const r = humanTime(readEvents(root), {
    change: opts.change || null,
    prd: opts.prd || null,
    since: opts.since || null,
    until: opts.until || null,
    catalog,
    roles,
  });
  out(opts.json ? JSON.stringify(r, null, 2) : formatTime(r));
  return 0;
}

export const timeCommand: Command = {
  name: 'time',
  usage: `  pedd time [--change DEV-nnn | --prd <path in the spec>] [--since YYYY-MM-DD] [--until YYYY-MM-DD] [--json]
      Hours of people, from the messages each person typed (never their words), by stage, person,
      piece kind and credit (workspace.yaml pieces). 15 minutes between messages, 2 for the last.`,
  run: timeCmd,
};
