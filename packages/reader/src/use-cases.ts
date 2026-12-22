// readUseCases: what each role can do with the system, with its size (DEC-59). Before a PRD, a use case is
// a row of `foundations/use-cases.md` with the size the team expects; once its module's PRD is written, it
// is the flow with the same name, and its size is counted from the flow's steps and other paths.
//
// A spec with no list still has its use cases: the flows of its PRDs. It is asked for nothing new.

import { readBusiness } from './business.js';
import { clean, colOf } from './markdown.js';
import type { Spec } from './spec.js';
import type { AlternateFlow, Flow } from './views/prd-document.js';
import { prdDocument } from './views/prd-document.js';
import { prep } from './views/prep.js';

export type UseCaseSize = 'small' | 'medium' | 'large';
/** What one role, or the system alone, does with the product for one purpose. `steps` and `paths` are its text, compared to size a change. */
export interface SystemUseCase {
  /** `UC-nn`; null for a flow the list does not name. */
  id: string | null;
  name: string;
  module: string | null;
  roles: string[];
  /** What it serves: the IDs of a process, an entity, a rule or an objective. */
  serves: string[];
  /** `expected`, from the list, while no flow has its name; `counted`, from its flow; null when neither says it. */
  sized: 'expected' | 'counted' | null;
  size: UseCaseSize | null;
  /** It needs a sequence diagram: an outside service, something asynchronous, a failure halfway. */
  sequence: boolean;
  points: number | null;
  steps: string[];
  /** Its alternatives and exceptions, each one text; `pathNames`, the condition of each. */
  paths: string[];
  pathNames: string[];
  /** Written with its fields and the steps of each path, as DEC-59 has it. */
  form: boolean;
  sequenceText: string | null;
  flow: { id: string; prd: string } | null;
  at: string;
  line: number;
}
export interface UseCaseFinding {
  kind: 'missing' | 'contradiction';
  id: string;
  path: string;
  line: number;
  message: string;
}
export interface UseCases {
  listed: boolean;
  useCases: SystemUseCase[];
  points: number;
  findings: UseCaseFinding[];
}

export const USE_CASE_POINTS: Record<UseCaseSize, number> = { small: 1, medium: 2, large: 3 };
/** Over this many steps and paths, it is two use cases. */
const TOO_LARGE = 12;
const SYSTEM = /^(the )?(system|sistema)$/i;

const said = (s: string | null | undefined): string => {
  const t = clean(s);
  return /^[—–-]+$/.test(t) ? '' : t;
};
const names = (s: string | null | undefined): string[] =>
  said(s)
    .split(/\s*(?:·|,|;|\/)\s*/)
    .filter(Boolean);
const same = (a: string, b: string) => a.trim().toLowerCase() === b.trim().toLowerCase();

/** The size of so many steps and other paths: up to 3, 4 to 7, 8 or more. */
export const sizeOf = (n: number): UseCaseSize => (n <= 3 ? 'small' : n <= 7 ? 'medium' : 'large');
const pointsOf = (size: UseCaseSize | null, sequence: boolean): number | null => (size ? USE_CASE_POINTS[size] + (sequence ? 1 : 0) : null);

/** The `#### Sequence` under each `### F<n>` of a PRD, as written. */
function sequences(text: string): Map<string, string> {
  const out = new Map<string, string>();
  let flow: string | null = null,
    into: string | null = null,
    fenced = false;
  for (const l of text.split('\n')) {
    if (/^\s*```/.test(l)) fenced = !fenced;
    const h = fenced ? null : l.match(/^(#{2,6})\s+(.*)$/);
    if (h) {
      into = null;
      if (h[1].length <= 3) flow = h[2].replace(/`/g, '').match(/^F\d+\b/)?.[0] ?? null;
      else if (flow && /^sequence\b/i.test(h[2])) {
        into = flow;
        out.set(flow, out.get(flow) ?? '');
        continue;
      }
    }
    if (into) out.set(into, `${out.get(into)}${l.trim()}\n`);
  }
  return out;
}

/** What a use case written in its form leaves out, or says against itself (DEC-59). */
function formFindings(f: Flow, others: AlternateFlow[], roles: string[], path: string, line: number): UseCaseFinding[] {
  const out: UseCaseFinding[] = [],
    form = f.form!;
  const tell = (kind: UseCaseFinding['kind'], what: string) => out.push({ kind, id: f.id, path, line, message: `"${f.name}" (${f.id}) ${what}` });
  const lacks: string[] = (
    [
      ['scope', 'its scope and level'],
      ['goal', 'its goal'],
      ['preconditions', 'its preconditions, or *none*'],
      ['primary', 'its primary actor'],
      ['secondary', 'its secondary actors, or *none*'],
    ] as const
  )
    .filter(([k]) => !said(form[k]))
    .map(([, x]) => x);
  if (!form.end) lacks.push('how it ends');
  if (lacks.length) tell('missing', `does not say ${lacks.join(', ')}`);
  for (const r of names(form.primary))
    if (roles.length && !SYSTEM.test(r) && !roles.some((x) => same(x, r)))
      tell('contradiction', `has the primary actor ${r}, which Roles does not have`);
  const seen = new Set<string>();
  for (const p of others) {
    if (!p.id) {
      tell('missing', `has "${p.name}" in the table of other flows: in this form it has its own steps`);
      continue;
    }
    if (seen.has(p.id)) tell('contradiction', `has two paths ${p.id}`);
    seen.add(p.id);
    const no = [!p.name && 'its condition', !p.steps!.length && 'its steps', !p.how && 'how it ends'].filter(Boolean);
    if (no.length) tell('missing', `does not say, of ${p.id}, ${no.join(', ')}`);
    if (p.steps!.some((s) => !s.n.startsWith(p.id!))) tell('missing', `numbers a step of ${p.id} apart from it: ${p.id}1, ${p.id}2`);
    if (p.kind === 'alternate' && p.how === 'failure') tell('missing', `has the alternative ${p.id}, which ends in failure: it is an exception`);
  }
  return out;
}

export function readUseCases(model: Spec): UseCases {
  const c = prep(model);
  const path = `${c.root}/foundations/use-cases.md`;
  const findings: UseCaseFinding[] = [];

  const flows: (SystemUseCase & { module: string })[] = [];
  const known = readBusiness(model).roles;
  for (const prd of model.prds) {
    const doc = c.docOf.get(prd.path);
    if (!doc || prd.status === 'deprecated') continue;
    const section = prdDocument(doc.text).sections.find((s) => s.key === 'flows');
    const drawn = sequences(doc.text);
    for (const f of section?.flows ?? []) {
      const steps = f.steps.map((s) => `${clean(s.role)}: ${clean(s.does)}`);
      const others = (section!.alternates ?? []).filter((a) => a.from.match(/\bF\d+\b/)?.[0] === f.id);
      // A path is one text with its steps: it counts one, as in a flow written before, and a step it gains changes it.
      const paths = others.map((a) =>
        a.steps
          ? `${a.kind} · ${a.name}: ${a.steps.map((s) => `${clean(s.role)}: ${clean(s.does)}`).join(' · ')} → ${clean(a.ends)}`
          : `${a.name} (${clean(a.from)}): ${clean(a.changes)} → ${clean(a.ends)}`,
      );
      const size = steps.length ? sizeOf(steps.length + paths.length) : null,
        sequence = drawn.has(f.id);
      const line = Math.max(1, doc.lines.findIndex((l) => l.replace(/`/g, '').startsWith(`### ${f.id} `)) + 1);
      if (f.form)
        findings.push(
          ...formFindings(
            f,
            others,
            known.map((r) => r.name),
            prd.path,
            line,
          ),
        );
      flows.push({
        id: null,
        name: f.name.replace(/\s*\[#.*\]$/, ''),
        module: prd.module,
        roles: [...new Set(f.steps.flatMap((s) => names(s.role)))],
        serves: [],
        sized: size && 'counted',
        size,
        sequence,
        points: pointsOf(size, sequence),
        steps,
        paths,
        pathNames: others.map((a) => clean(a.name).toLowerCase()),
        form: !!f.form,
        sequenceText: drawn.get(f.id)?.trim() ?? null,
        flow: { id: f.id, prd: prd.path },
        at: prd.path,
        line,
      });
    }
  }

  const list = c.docOf.get(path);
  const useCases: SystemUseCase[] = [];
  const taken = new Set<SystemUseCase>();
  for (const t of list?.tables ?? []) {
    if (!/^uc$/i.test(clean(t.header[0]))) continue;
    for (const r of t.rows) {
      const cell = (re: RegExp) => {
        const i = colOf(t.header, re);
        return i < 0 ? '' : said(r.cells[i]);
      };
      const id = said(r.cells[0]).match(/\bUC-\d+\b/)?.[0],
        name = cell(/^use case$/i);
      if (!id) continue;
      const module = cell(/^module$/i) || null;
      const flow = flows.find((f) => !taken.has(f) && module && f.module === module && same(f.name, name));
      if (flow) taken.add(flow);
      const expected = cell(/^size$/i).toLowerCase();
      const size = flow?.size ?? (expected in USE_CASE_POINTS ? (expected as UseCaseSize) : null);
      // Said in the list, it counts even while nobody drew it: the check asks for the drawing.
      const sequence = /^(yes|s[ií])$/i.test(cell(/^sequence$/i)) || !!flow?.sequence;
      useCases.push({
        id,
        name,
        module,
        roles: names(cell(/^roles?$/i)),
        serves: cell(/^serves$/i).match(/\b(PRC|ENT|RULE|OBJ)-\d+\b/g) ?? [],
        sized: flow?.size ? 'counted' : size && 'expected',
        size,
        sequence,
        points: pointsOf(size, sequence),
        steps: flow?.steps ?? [],
        paths: flow?.paths ?? [],
        pathNames: flow?.pathNames ?? [],
        form: flow?.form ?? false,
        sequenceText: flow?.sequenceText ?? null,
        flow: flow?.flow ?? null,
        at: path,
        line: r.line,
      });
    }
  }
  const listed = useCases.length > 0;
  const unlisted = flows.filter((f) => !taken.has(f));

  if (listed) {
    const { objectives, processes } = readBusiness(model),
      roles = known;
    const written = new Set(flows.map((f) => f.module)),
      modules = new Set([...c.modules.keys(), ...c.unmapped.keys()]);
    const seen = new Set<string>();
    for (const u of useCases) {
      const tell = (kind: UseCaseFinding['kind'], what: string) =>
        findings.push({ kind, id: u.id!, path: u.at, line: u.line, message: `"${u.name}" (${u.id}) ${what}` });
      if (seen.has(u.id!)) tell('contradiction', 'has the ID of another use case');
      seen.add(u.id!);
      for (const s of u.serves) {
        const where = s.startsWith('PRC-')
          ? processes.length && !processes.some((x) => x.id === s) && 'Processes'
          : s.startsWith('OBJ-')
            ? objectives.length && !objectives.some((x) => x.id === s) && 'the goal'
            : null;
        if (where) tell('contradiction', `serves ${s}, which ${where} does not have`);
      }
      for (const r of u.roles)
        if (roles.length && !SYSTEM.test(r) && !roles.some((x) => same(x.name, r)))
          tell('contradiction', `names the role ${r}, which Roles does not have`);
      if (u.module && modules.size && !modules.has(u.module)) tell('contradiction', `is in the module ${u.module}, which does not exist`);
      const lacks = [
        !u.name && 'its name',
        !u.roles.length && 'who does it',
        !u.serves.length && 'what it serves: a process, an entity, a rule or an objective',
        modules.size > 0 && !u.module && 'its module',
        !u.size && !u.flow && 'the size expected',
      ].filter(Boolean);
      if (lacks.length) tell('missing', `does not say ${lacks.join(', ')}`);
      if (u.module && written.has(u.module) && !u.flow) tell('missing', `has no flow with its name in the PRD of ${u.module}`);
      const n = u.steps.length + u.paths.length;
      if (u.flow && u.sequence && u.sequenceText === null) tell('missing', 'needs a sequence, and its flow has none drawn');
      if (u.flow && n === 1) tell('missing', 'is one step: a click is a step of a use case, not one');
      if (n > TOO_LARGE) tell('missing', `has ${n} steps and paths: over ${TOO_LARGE}, it is two use cases`);
    }
    for (const f of unlisted)
      findings.push({
        kind: 'missing',
        id: f.flow!.id,
        path: f.at,
        line: f.line,
        message: `"${f.name}" (${f.flow!.id}) is a flow the list of use cases does not name`,
      });
    const served = new Set(useCases.flatMap((u) => u.serves));
    for (const p of processes)
      if (p.mark !== 'dropped' && p.module && !served.has(p.id))
        findings.push({
          kind: 'missing',
          id: p.id,
          path: p.at,
          line: p.line,
          message: `"${p.name}" (${p.id}) goes to ${p.module} and no use case serves it`,
        });
  }

  const all = [...useCases, ...unlisted];
  return { listed, useCases: all, points: all.reduce((n, u) => n + (u.points ?? 0), 0), findings };
}

/** A use case a change adds, changes or removes, with the points of that work alone. */
export interface SizedChange {
  name: string;
  module: string | null;
  change: 'added' | 'changed' | 'removed';
  pieces: number;
  sequence: boolean;
  points: number;
}

/** How many of `now` are not in `base`, each counted once; or, when only some were taken away, those. */
function touched(base: string[], now: string[]): number {
  const left = [...base];
  const fresh = now.filter((x) => {
    const i = left.indexOf(x);
    if (i < 0) return true;
    left.splice(i, 1);
    return false;
  }).length;
  return Math.max(fresh, left.length);
}

/**
 * The size of a change: each use case it adds counts whole; each one it changes, by its steps and paths added,
 * changed or removed; a sequence drawn or changed, one more. One point at least for each use case touched.
 */
export function sizeChange(base: UseCases, now: UseCases): { changes: SizedChange[]; points: number } {
  const key = (u: SystemUseCase) => (u.id ? [u.id] : []).concat(u.flow ? [`${u.flow.prd}#${u.flow.id}`] : []);
  const changes: SizedChange[] = [],
    kept = new Set<SystemUseCase>();
  for (const u of now.useCases) {
    const old =
      base.useCases.find((b) => !kept.has(b) && key(b).some((k) => key(u).includes(k))) ??
      base.useCases.find((b) => !kept.has(b) && b.module === u.module && same(b.name, u.name));
    if (!old) {
      if (u.points)
        changes.push({
          name: u.name,
          module: u.module,
          change: 'added',
          pieces: u.steps.length + u.paths.length,
          sequence: u.sequence,
          points: u.points,
        });
      continue;
    }
    kept.add(old);
    // Its flow is written for the first time: the same use case, expected before and counted now.
    if (!old.flow && u.flow) {
      changes.push({
        name: u.name,
        module: u.module,
        change: 'added',
        pieces: u.steps.length + u.paths.length,
        sequence: u.sequence,
        points: u.points ?? 0,
      });
      continue;
    }
    // Rewritten in the form of a use case, it is the same work: only a path that was not there counts.
    const pieces = touched(old.steps, u.steps) + (old.form === u.form ? touched(old.paths, u.paths) : touched(old.pathNames, u.pathNames));
    const sequence = u.sequence && old.sequenceText !== u.sequenceText;
    if (!pieces && !sequence && old.sequence === u.sequence) continue;
    changes.push({
      name: u.name,
      module: u.module,
      change: 'changed',
      pieces,
      sequence,
      points: USE_CASE_POINTS[sizeOf(pieces)] + (sequence ? 1 : 0),
    });
  }
  for (const b of base.useCases)
    if (!kept.has(b) && b.flow) changes.push({ name: b.name, module: b.module, change: 'removed', pieces: 0, sequence: false, points: 1 });
  return { changes, points: changes.reduce((n, x) => n + x.points, 0) };
}
