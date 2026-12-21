// `pedd pieces`: which piece to keep, improve or remove, and the drills (ARCH-27).
import { formatPieces, PIECES, piecesReport } from '../pieces.js';
import { appendEvent, person, readEvents } from '../steps.js';
import type { Command, Io } from './command.js';
import { green, options, projectRoot, red, yellow } from './command.js';

function piecesCmd(args: string[], { cwd, out, err }: Io): number {
  const { opts, rest } = options(args, ['window', 'since', 'change', 'note', 'root'], ['json']);
  const root = projectRoot(cwd, opts);
  if (rest[0] === 'drill') {
    const [, piece, result] = rest;
    if (!PIECES.some((p) => p.id === piece) || !['caught', 'missed'].includes(result)) {
      err(
        red(
          `usage: pedd pieces drill <piece> caught|missed [--change DEV-nnn] [--note <what was planted>]. Pieces: ${PIECES.map((p) => p.id).join(', ')}`,
        ),
      );
      return 2;
    }
    appendEvent(root, {
      at: new Date().toISOString(),
      kind: 'drill',
      piece,
      result,
      change: opts.change || null,
      note: opts.note || null,
      actor: person(root),
      source: 'cli',
    });
    out(`${result === 'caught' ? green('✓') : yellow('!')} drill on ${piece}: ${result}`);
    return 0;
  }
  const r = piecesReport(readEvents(root), { window: Number(opts.window) || 10, since: opts.since || null });
  out(opts.json ? JSON.stringify(r, null, 2) : formatPieces(r));
  return 0;
}

export const piecesCommand: Command = {
  name: 'pieces',
  usage: `  pedd pieces [--window <n>] [--since YYYY-MM-DD] [--json]
      Which piece of the framework to keep, improve or remove (ARCH-27): stages and judges by their use
      and rounds over the last <n> changes (10), views by how often they are opened, insurance pieces by
      their drills, never by their use.
  pedd pieces drill <piece> caught|missed [--change DEV-nnn] [--note <what was planted>]
      Records a drill: a known defect planted on purpose, and whether the piece caught it.`,
  run: piecesCmd,
};
