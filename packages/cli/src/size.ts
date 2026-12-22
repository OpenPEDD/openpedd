// pedd size: the points of a product, or of a change, from its use cases (DEC-59). Read from the spec alone.
import type { SizedChange, SystemUseCase, UseCases } from '@openpedd/reader';

const rows = (head: string[], list: (string | number)[][]): string => {
  const w = head.map((h, i) => Math.max(h.length, ...list.map((r) => String(r[i]).length)));
  return [head, ...list]
    .map((r) =>
      r
        .map((x, i) => String(x).padEnd(w[i]))
        .join('  ')
        .trimEnd(),
    )
    .join('\n');
};
const where = (u: SystemUseCase) => [u.module, u.flow?.id].filter(Boolean).join(' · ') || '—';

/** Every use case with its size, and the total. */
export function formatSize({ useCases, points }: UseCases): string {
  if (!useCases.length) return 'No use cases: neither a list in foundations/use-cases.md nor a flow in a PRD.';
  const expected = useCases.filter((u) => u.sized === 'expected').length,
    unknown = useCases.filter((u) => !u.sized).length;
  const out = [
    `${points} point(s) in ${useCases.length} use case(s)${expected ? `, ${expected} of them expected: their PRD is not written` : ''}${unknown ? `, ${unknown} with no size` : ''}`,
    '',
  ];
  out.push(
    rows(
      ['use case', 'where', 'steps', 'paths', 'sequence', 'size', 'points'],
      useCases.map((u) => [
        u.name,
        where(u),
        u.flow ? u.steps.length : '—',
        u.flow ? u.paths.length : '—',
        u.sequence ? 'yes' : '',
        u.sized === 'expected' ? `${u.size}, expected` : (u.size ?? '—'),
        u.points ?? '—',
      ]),
    ),
  );
  return out.join('\n');
}

/** What a change adds, changes or removes, and its total. */
export function formatChange({ changes, points }: { changes: SizedChange[]; points: number }, against: string): string {
  if (!changes.length) return `0 points: no use case differs from ${against}`;
  return [
    `${points} point(s) in ${changes.length} use case(s), against ${against}`,
    '',
    rows(
      ['use case', 'module', 'change', 'steps and paths', 'sequence', 'points'],
      changes.map((x) => [x.name, x.module ?? '—', x.change, x.pieces, x.sequence ? 'yes' : '', x.points]),
    ),
  ].join('\n');
}
