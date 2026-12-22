// `pedd step`: a step's clock, started, delivered and judged (ENT-23).
import { readWorkspace } from '../lib/workspace.js';
import type { StepEvent } from '../steps.js';
import { closeStep, StepError, startStep } from '../steps.js';
import type { Command, Io } from './command.js';
import { options, projectRoot } from './command.js';

function stepCmd(args: string[], { cwd, out }: Io): number {
  const { opts, rest } = options(args, ['change', 'prd', 'flow', 'piece', 'as', 'root'], ['json']);
  const [sub, arg] = rest as (string | undefined)[];
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  let e: StepEvent;
  if (sub === 'start') {
    e = startStep(root, {
      stage: arg ?? '',
      change: opts.change || null,
      prd: opts.prd || null,
      flow: opts.flow || null,
      pieces: opts.piece
        ? String(opts.piece)
            .split(',')
            .map((p) => p.trim())
            .filter(Boolean)
        : null,
      spec: ws.spec,
      as: opts.as || null,
    });
  } else if (sub === 'deliver' || sub === 'pass' || sub === 'reject') {
    e = closeStep(root, { to: ({ deliver: 'delivered', pass: 'passed', reject: 'rejected' } as const)[sub], step: arg || null, as: opts.as || null });
  } else throw new StepError('pedd step start|deliver|pass|reject … (pedd help)');
  if (opts.json) {
    out(JSON.stringify(e));
    return 0;
  }
  out(e.id);
  out(
    `  ${e.to} · ${e.stage}${e.prd ? ` · ${e.prd}${e.flow ? ` ${e.flow}` : ''}` : ''}${e.pieces.length ? ` · ${e.pieces.join(', ')}` : ''} · ${e.actor} · ${e.at}`,
  );
  return 0;
}

export const stepCommand: Command = {
  name: 'step',
  usage: `  pedd step start <stage> [--change DEV-nnn] [--prd <path in the spec>] [--flow F<n>] [--piece a,b]
      start_step: a step's clock, stamped by the tool, with the person's git user.email; prints the step's
      ID. Its piece kinds: --piece, else the flow's Piece: line, else every one the PRD names.
  pedd step deliver|pass|reject [<step>]
      deliver_step, and the judge's verdict. Without <step>: the person's open step. A rejected step opens again.`,
  run: stepCmd,
};
