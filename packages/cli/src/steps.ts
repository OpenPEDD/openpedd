// The step clock (ENT-23, steps): `pedd step start|deliver|pass|reject` append `step` events to
// .pedd/trace/events.jsonl, with the tool's time and the person's git user.email, never the agent's.
import { randomBytes } from 'node:crypto';
import { appendFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { isChangeId } from '@openpedd/reader';
import { splitRow } from '@openpedd/reader/markdown';
import { PeddError } from './lib/errors.js';
import { gitOut } from './lib/git.js';

export const EVENTS = '.pedd/trace/events.jsonl';
/** The stages and steps a clock starts on (DEC-48, DEC-50): build runs in two sessions, build-tests and build. */
export const STAGES = ['specify', 'architect', 'design', 'build-tests', 'build', 'verify', 'publish', 'measure'];

export class StepError extends PeddError {}

export type StepState = 'started' | 'delivered' | 'passed' | 'rejected';

/** One line of events.jsonl: a `step` or a `human` event, or another kind the trace holds. */
export interface TraceEvent {
  at: string;
  kind: string;
  id?: string;
  to?: StepState;
  stage?: string;
  change?: string | null;
  prd?: string | null;
  flow?: string | null;
  pieces?: string[];
  piece_keys?: string[];
  actor?: string;
  source?: string;
  /** A human event: the step open when the person typed. */
  step?: string | null;
  [field: string]: unknown;
}

/** A step event with every field it carries. */
export interface StepEvent extends TraceEvent {
  kind: 'step';
  id: string;
  to: StepState;
  stage: string;
  change: string | null;
  prd: string | null;
  flow: string | null;
  pieces: string[];
  piece_keys: string[];
  actor: string;
  source: 'cli';
}

/** A step, from its events: what started it, and its last state. */
export interface Step extends TraceEvent {
  id: string;
  state: StepState;
  startedAt: string;
  lastAt: string;
}

/** Every event of the project, in file order. A line that is not JSON is skipped. */
export function readEvents(root: string): TraceEvent[] {
  const path = join(root, EVENTS);
  if (!existsSync(path)) return [];
  const out: TraceEvent[] = [];
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    if (!line.trim()) continue;
    try {
      out.push(JSON.parse(line) as TraceEvent);
    } catch {
      /* a broken line is not an event */
    }
  }
  return out;
}

export function appendEvent<E extends TraceEvent>(root: string, event: E): E {
  const path = join(root, EVENTS);
  mkdirSync(dirname(path), { recursive: true });
  appendFileSync(path, JSON.stringify(event) + '\n');
  return event;
}

/** The person: git user.email in the project, else "unknown". */
export function person(root: string): string {
  return gitOut(root, ['config', 'user.email'])?.trim() || 'unknown';
}

/** The steps, by ID: what started them, and their last state. */
export function stepsOf(events: TraceEvent[]): Map<string, Step> {
  const steps = new Map<string, Step>();
  for (const e of events) {
    if (e.kind !== 'step' || !e.id || !e.to) continue;
    if (e.to === 'started' && !steps.has(e.id)) steps.set(e.id, { ...e, id: e.id, state: 'started', startedAt: e.at, lastAt: e.at });
    const s = steps.get(e.id);
    if (s) {
      s.state = e.to;
      s.lastAt = e.at;
    }
  }
  return steps;
}

/** A person's open step (DLT-0013): the last one they started, or that was rejected, and not delivered since. */
export function openStep(events: TraceEvent[], who: string): Step | null {
  let open: Step | null = null;
  for (const s of stepsOf(events).values()) {
    if (s.actor !== who || (s.state !== 'started' && s.state !== 'rejected')) continue;
    if (!open || s.lastAt >= open.lastAt) open = s;
  }
  return open;
}

const clean = (s: string): string => s.replace(/`/g, '').trim();
const list = (s: string): string[] => s.split(',').map(clean).filter(Boolean);

/** A piece of a PRD: its kind, the flow it is under, and its key, `form.compound#2`. */
export interface PieceUnit {
  flow: string | null;
  kind: string;
  key: string;
}

/**
 * The piece kinds a step carries (DLT-0013): the `Piece:` line under a flow's heading, and the `Piece`
 * column of the PRD's tables. With a flow, only that flow's; without, every one the PRD names.
 */
export function piecesOf(text: string, flow?: string | null): string[] {
  return pieceUnits(text, flow).map((u) => u.kind);
}

/** The same, each with its key in the PRD, `form.compound#2`: the kind's n-th, in the order written. */
export function pieceUnits(text: string, flow?: string | null): PieceUnit[] {
  const lines = text.split('\n');
  const flows: Omit<PieceUnit, 'key'>[] = [],
    tables: Omit<PieceUnit, 'key'>[] = [];
  let current: string | null = null,
    header: string[] | null = null;
  for (const line of lines) {
    const h = line.match(/^#{2,4}\s+`?(F\d+)`?\s*·/);
    if (/^#{1,6}\s/.test(line)) {
      current = h ? h[1] : null;
      header = null;
    }
    const p = line.match(/^\s*Pieces?:\s*(.+)$/i);
    if (p && current) {
      const at = current;
      flows.push(...list(p[1]).map((kind) => ({ flow: at, kind })));
    }
    if (/^\s*\|/.test(line)) {
      const cells = splitRow(line);
      if (!header) {
        header = cells;
        continue;
      }
      if (cells.every((c) => /^:?-+:?$/.test(c))) continue;
      const at = header.findIndex((c) => /^pieces?$/i.test(clean(c)));
      const under = current;
      if (at >= 0 && cells[at] && clean(cells[at]) !== '—') tables.push(...list(cells[at]).map((kind) => ({ flow: under, kind })));
    } else header = null;
  }
  const n: Record<string, number> = {};
  const all = [...flows, ...tables].map((x) => ({ ...x, key: `${x.kind}#${(n[x.kind] = (n[x.kind] || 0) + 1)}` }));
  return flow ? all.filter((x) => x.flow === flow) : all;
}

export interface StartOptions {
  stage: string;
  change?: string | null;
  prd?: string | null;
  flow?: string | null;
  pieces?: string[] | null;
  spec?: string;
  as?: string | null;
  now?: Date;
}

/** `start_step`: a new step, its ID printed for deliver. */
export function startStep(
  root: string,
  { stage, change = null, prd = null, flow = null, pieces = null, spec = 'spec', as = null, now = new Date() }: StartOptions,
): StepEvent {
  if (!STAGES.includes(stage)) throw new StepError(`pedd step start <stage>: one of ${STAGES.join(', ')}`);
  if (change && !isChangeId(change)) throw new StepError(`--change ${change}: a development is DEV-nnn`);
  if (flow && !/^F\d+$/.test(flow)) throw new StepError(`--flow ${flow}: a flow is F<n>`);
  if (flow && !prd) throw new StepError('--flow needs --prd: the PRD the flow is in');
  const id = `${change || 'none'}/${stage}/${randomBytes(3).toString('hex')}`;
  let units: { kind: string; key: string }[] = (pieces || []).map((kind) => ({ kind, key: `${kind}@${id}` }));
  if (prd) {
    const path = join(root, spec, prd);
    if (!existsSync(path)) throw new StepError(`--prd ${prd}: no ${spec}/${prd}`);
    if (!pieces) units = pieceUnits(readFileSync(path, 'utf8'), flow);
  }
  const event: StepEvent = {
    at: now.toISOString(),
    kind: 'step',
    id,
    to: 'started',
    stage,
    change,
    prd,
    flow,
    pieces: units.map((u) => u.kind),
    piece_keys: units.map((u) => u.key),
    actor: as || person(root),
    source: 'cli',
  };
  return appendEvent(root, event);
}

export interface CloseOptions {
  to: Exclude<StepState, 'started'>;
  step?: string | null;
  as?: string | null;
  now?: Date;
}

/** `deliver_step`, and the judge's `passed` or `rejected`: on the given step, or the person's open one. */
export function closeStep(root: string, { to, step = null, as = null, now = new Date() }: CloseOptions): StepEvent {
  const events = readEvents(root);
  const who = as || person(root);
  const steps = stepsOf(events);
  const s = step ? steps.get(step) : openStep(events, who);
  if (!s)
    throw new StepError(
      step ? `no step ${step} in ${EVENTS}` : `${who} has no open step: pedd step ${to === 'delivered' ? 'deliver' : to.replace(/ed$/, '')} <step>`,
    );
  const allowed: Record<CloseOptions['to'], StepState[]> = { delivered: ['started', 'rejected'], passed: ['delivered'], rejected: ['delivered'] };
  if (!allowed[to].includes(s.state)) throw new StepError(`${s.id} is ${s.state}: it cannot go to ${to}`);
  const event: StepEvent = {
    at: now.toISOString(),
    kind: 'step',
    id: s.id,
    to,
    stage: s.stage ?? '',
    change: s.change ?? null,
    prd: s.prd ?? null,
    flow: s.flow ?? null,
    pieces: s.pieces ?? [],
    piece_keys: s.piece_keys ?? [],
    actor: who,
    source: 'cli',
  };
  return appendEvent(root, event);
}
