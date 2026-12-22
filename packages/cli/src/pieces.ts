// pedd pieces: which piece of the framework to keep, improve or remove (ARCH-27, DEC-51), from the
// events the project already writes: `step` (stages and their judges), `view` (pedd view opens) and
// `drill` (a defect planted on purpose, caught or missed). Each kind of piece is read by its own rule:
// a frequent one by use and rounds, an insurance one by its drills, never by use; a reference one by
// who reads it, which the MCP measures (not built yet).

import type { TraceEvent } from './steps.js';
import { stepsOf } from './steps.js';

export type PieceKind = 'frequent' | 'insurance' | 'reference';

/** A piece of the framework, as ARCH-27's table lists it. */
export interface Piece {
  id: string;
  kind: PieceKind;
  what: 'stage' | 'judge' | 'view' | 'lens' | 'check';
  stage?: string;
  view?: string;
}

export const PIECES: Piece[] = [
  { id: 'specify', kind: 'frequent', what: 'stage', stage: 'specify' },
  { id: 'architect', kind: 'frequent', what: 'stage', stage: 'architect' },
  { id: 'design', kind: 'frequent', what: 'stage', stage: 'design' },
  { id: 'build-tests', kind: 'frequent', what: 'stage', stage: 'build-tests' },
  { id: 'build', kind: 'frequent', what: 'stage', stage: 'build' },
  { id: 'verify', kind: 'frequent', what: 'stage', stage: 'verify' },
  { id: 'spec-judge', kind: 'frequent', what: 'judge', stage: 'specify' },
  { id: 'design-judge', kind: 'frequent', what: 'judge', stage: 'design' },
  { id: 'verify-judge', kind: 'frequent', what: 'judge', stage: 'verify' },
  { id: 'verify-judge:security', kind: 'insurance', what: 'lens' },
  { id: 'verify-judge:permissions', kind: 'insurance', what: 'lens' },
  { id: 'check:criteria', kind: 'insurance', what: 'check' },
  { id: 'check:locked', kind: 'insurance', what: 'check' },
  { id: 'check:loose', kind: 'insurance', what: 'check' },
  ...['stages', 'entities', 'states', 'activity', 'sequence', 'prd'].map(
    (v): Piece => ({ id: `view:${v}`, kind: 'frequent', what: 'view', view: v }),
  ),
  { id: 'view:security', kind: 'insurance', what: 'view', view: 'security' },
  { id: 'view:context', kind: 'reference', what: 'view', view: 'context' },
  { id: 'view:glossary', kind: 'reference', what: 'view', view: 'glossary' },
];

export interface PiecesOptions {
  window?: number;
  since?: string | null;
}

/** One row of the report: the piece, what the events say of it, and what that reads as. */
export interface PieceRow {
  id: string;
  kind: PieceKind;
  /** Changes it took part in, or views opened, in the window. */
  uses: number | null;
  /** For a judge: rounds rejected and passed. */
  rejected: number | null;
  passed: number | null;
  /** Drills, caught and missed. */
  caught: number;
  missed: number;
  reading: string;
}

export interface PiecesReport {
  window: number;
  changes: number;
  since: string | null;
  rows: PieceRow[];
}

/** The report: the last `window` changes (by their steps), and the drills and view opens since then. */
export function piecesReport(events: TraceEvent[], { window = 10, since = null }: PiecesOptions = {}): PiecesReport {
  const steps = [...stepsOf(events.filter((e) => !since || (e.at ?? '') >= since)).values()];
  // The last `window` changes, by when their first step started.
  const first = new Map<string, string>();
  for (const s of steps) if (s.change && (!first.has(s.change) || s.startedAt < first.get(s.change)!)) first.set(s.change, s.startedAt);
  const changes = [...first]
    .sort((a, b) => b[1].localeCompare(a[1]))
    .slice(0, window)
    .map(([c]) => c);
  const from = changes.length ? first.get(changes[changes.length - 1])! : since;
  const inWindow = (e: TraceEvent) => (!from || (e.at ?? '') >= from) && (!since || (e.at ?? '') >= since);
  const mine = steps.filter((s) => s.change && changes.includes(s.change));
  const rounds = events.filter((e) => e.kind === 'step' && (e.to === 'passed' || e.to === 'rejected') && e.change && changes.includes(e.change));
  const drills = events.filter((e) => e.kind === 'drill' && inWindow(e));
  const opens = events.filter((e) => e.kind === 'view' && inWindow(e));
  const early = changes.length < window ? `too early to judge: ${changes.length} of ${window} changes` : null;

  const rows = PIECES.map((p): PieceRow => {
    const d = drills.filter((e) => e.piece === p.id);
    const caught = d.filter((e) => e.result === 'caught').length,
      missed = d.filter((e) => e.result === 'missed').length;
    let uses: number | null = null,
      rejected: number | null = null,
      passed: number | null = null;
    if (p.what === 'stage') uses = new Set(mine.filter((s) => s.stage === p.stage).map((s) => s.change)).size;
    if (p.what === 'judge') {
      const r = rounds.filter((e) => e.stage === p.stage);
      rejected = r.filter((e) => e.to === 'rejected').length;
      passed = r.filter((e) => e.to === 'passed').length;
      uses = new Set(r.map((e) => e.change)).size;
    }
    if (p.what === 'view') uses = opens.filter((e) => e.view === p.view).length;
    return {
      id: p.id,
      kind: p.kind,
      uses,
      rejected,
      passed,
      caught,
      missed,
      reading: readingOf(p, { uses, rejected, passed, caught, missed }, early, window),
    };
  });
  return { window, changes: changes.length, since, rows };
}

/** ARCH-27's rule for each kind of piece. */
function readingOf(
  p: Piece,
  r: { uses: number | null; rejected: number | null; passed: number | null; caught: number; missed: number },
  early: string | null,
  window: number,
): string {
  if (p.kind === 'insurance') {
    if (r.missed) return `improve: missed ${r.missed} of ${r.caught + r.missed} planted defects`;
    if (!r.caught) return 'drill due: never judged by its use';
    return `keep: caught ${r.caught} planted defect${r.caught > 1 ? 's' : ''}`;
  }
  if (p.kind === 'reference') return `judged by who reads it: agents' reads come from the MCP (not measured yet)${r.uses ? `; ${r.uses} opens` : ''}`;
  if (early) return early;
  if (!r.uses) return `unused in ${window} changes: turn it off for a few, then decide`;
  if (p.what === 'judge' && r.rejected === 0) return 'never rejected: read its findings before keeping it';
  return 'keep';
}

const pad = (s: string, n: number) => s.padEnd(n);

/** The report as text. */
export function formatPieces(r: PiecesReport): string {
  const lines = [
    `The last ${r.changes} change(s)${r.since ? ` since ${r.since}` : ''} (window ${r.window}). Precision of findings and bugs at the merge come from the pull requests: OpenPEDD Cloud.`,
    '',
  ];
  lines.push(`${pad('Piece', 26)}${pad('Kind', 11)}${pad('Uses', 6)}${pad('Rounds ✗/✓', 12)}${pad('Drills ✓/✗', 12)}Reading`);
  for (const x of r.rows) {
    lines.push(
      `${pad(x.id, 26)}${pad(x.kind, 11)}${pad(x.uses === null ? '—' : String(x.uses), 6)}${pad(x.rejected === null ? '—' : `${x.rejected}/${x.passed}`, 12)}${pad(x.caught + x.missed ? `${x.caught}/${x.missed}` : '—', 12)}${x.reading}`,
    );
  }
  return lines.join('\n');
}
