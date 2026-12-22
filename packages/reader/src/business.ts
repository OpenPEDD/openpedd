// readBusiness: the objectives, the roles and the processes of a product, joined, with what each still lacks
// (DEC-58). It is what a view needs to show them: an objective with its starting value and its target, a role
// with the processes it answers for, a process with its version and the one planned next.
//
// Each piece is written once and joined here: the starting value comes from the Initial Assessment, and the
// processes a role takes part in, from Processes.

import type { BusinessRow, MapProcess, PlannedVersion, ProcessTable } from './business-map.js';
import { isOldMapFile, MAP_FILES } from './business-map.js';
import { clean, colOf } from './markdown.js';
import type { Spec } from './spec.js';
import { prep } from './views/prep.js';

/** An objective. `id` is null in a project from before, which wrote one metric with no ID. */
export interface Objective {
  id: string | null;
  name: string;
  metric: string | null;
  /** The value before the project, from the Initial Assessment; null when there is none. */
  start: { value: string; measuredOn: string | null; how: string | null } | null;
  target: string | null;
  by: string | null;
  measuredBy: string | null;
  /** The processes that serve it. */
  processes: string[];
  at: string;
  line: number;
}
/** A role. `responsible` and `participates` are computed from Processes, never written in the role. */
/** `outside`: someone who takes part and is not of the business, such as a client or a supplier (`Held in`: `outside`). */
export interface RoleRead {
  name: string;
  answersFor: string | null;
  heldIn: string | null;
  outside: boolean;
  responsible: string[];
  participates: string[];
  at: string;
  line: number;
}
/** A process, its table row and its heading joined. */
export interface ProcessRead {
  id: string;
  name: string;
  startsWith: string | null;
  responsible: string[];
  roles: string[];
  result: string | null;
  objectives: string[];
  confirmedBy: string | null;
  mark: string | null;
  module: string | null;
  version: number | null;
  state: 'planned' | 'current' | null;
  planned: PlannedVersion | null;
  steps: BusinessRow[];
  at: string;
  line: number;
}
/** What is wrong: `missing`, still to write; `contradiction`, two pieces that cannot both be true. */
export interface BusinessFinding {
  kind: 'missing' | 'contradiction';
  id: string;
  path: string;
  line: number;
  message: string;
}
export interface Business {
  objectives: Objective[];
  roles: RoleRead[];
  processes: ProcessRead[];
  findings: BusinessFinding[];
}

/** The system takes part in a process, and is not a role anyone holds. */
const SYSTEM = /^(the )?(system|sistema)$/i;
const said = (s: string | null | undefined): string | null => {
  const t = clean(s);
  return t && !/^[—–-]+$/.test(t) ? t : null;
};
const names = (s: string | null | undefined): string[] => (said(s) ?? '').split(/\s*(?:·|,|;|\/)\s*/).filter(Boolean);
const isSteps = (t: ProcessTable) => t.header.some((h) => /^step$/i.test(h));
const same = (a: string, b: string) => a.toLowerCase() === b.toLowerCase();

export function readBusiness(model: Spec): Business {
  const c = prep(model);
  const f = `${c.root}/foundations`;
  const findings: BusinessFinding[] = [];
  const { asIs, toBe } = model.businessMap ?? {};
  const lineIn = (path: string, text: string) => Math.max(1, (c.docOf.get(path)?.lines.findIndex((l) => l.includes(text)) ?? -1) + 1);
  const say = (kind: BusinessFinding['kind'], id: string, path: string, line: number, message: string) =>
    findings.push({ kind, id, path, line, message });

  // Two files for the same thing: which one counts is not known.
  for (const [now, before] of [MAP_FILES.asIs, MAP_FILES.toBe]) {
    const dir = `${f}/business-map/`;
    if (c.docOf.has(dir + now) && c.docOf.has(dir + before))
      say('contradiction', before, dir + before, 1, `${now} and ${before} hold the same thing: keep ${now}`);
  }

  // Processes: a table row and a `### PRC-nn` heading are the same process.
  const fresh = !!toBe && !isOldMapFile(toBe.path);
  const joined = new Map<string, MapProcess>();
  for (const p of toBe?.processes ?? []) {
    const q = joined.get(p.id);
    joined.set(
      p.id,
      q
        ? {
            ...q,
            name: q.name || p.name,
            fields: { ...q.fields, ...p.fields },
            tables: [...q.tables, ...p.tables],
            mark: q.mark ?? p.mark,
            module: q.module ?? p.module,
            planned: q.planned ?? p.planned,
          }
        : p,
    );
  }
  const processes: ProcessRead[] = [...joined.values()].map((p) => {
    const x = p.fields,
      state = said(x.state)?.toLowerCase();
    const today = asIs?.processes.find((a) => a.id === p.id)?.fields;
    return {
      id: p.id,
      name: p.name || asIs?.processes.find((a) => a.id === p.id)?.name || p.id,
      // A process from before says its start only in the as-is.
      startsWith: said(x.starts_with) ?? (fresh ? null : said(today?.starts_with)),
      responsible: names(x.responsible),
      roles: names(x.roles ?? x.role),
      result: said(x.result),
      objectives: (x.objective ?? x.objectives ?? '').match(/\bOBJ-\d+\b/g) ?? [],
      confirmedBy: said(x.confirmed_by),
      mark: p.mark ?? null,
      module: said(p.module),
      version: /^v?\d+$/i.test(said(x.version) ?? '') ? Number(said(x.version)!.replace(/\D/g, '')) : null,
      state: state === 'planned' || state === 'current' ? state : null,
      planned: p.planned ?? null,
      steps: p.tables.filter(isSteps).flatMap((t) => t.rows),
      at: toBe!.path,
      line: lineIn(toBe!.path, p.id),
    };
  });
  const living = processes.filter((p) => p.mark !== 'dropped');

  // Objectives: a table whose first column is `OBJ`; in a project from before, the one with `Metric` and `Target`.
  const objectives: Objective[] = [];
  const starts = asIs?.startingValues ?? [];
  let written = false;
  const business = c.docs.filter((d) => d.path.startsWith(`${f}/business/`) && !/\/(README|stages)\.md$/.test(d.path));
  for (const own of [true, false]) {
    if (!own && written) break;
    for (const d of business)
      for (const t of d.tables) {
        if (own ? !/^obj$/i.test(clean(t.header[0])) : !/^metric$/i.test(clean(t.header[0])) || colOf(t.header, /^target$/i) < 0) continue;
        for (const r of t.rows) {
          const cell = (re: RegExp) => {
            const i = colOf(t.header, re);
            return i < 0 ? null : said(r.cells[i]);
          };
          const id = own ? (clean(r.cells[0]).match(/\bOBJ-\d+\b/)?.[0] ?? null) : null;
          if (own ? !id : !said(r.cells[0])) continue;
          written ||= own;
          const s = id ? starts.find((x) => (x.obj ?? x.objective ?? '').includes(id)) : undefined;
          const baseline = cell(/^baseline$/i);
          objectives.push({
            id,
            name: cell(/^objective$/i) ?? cell(/^metric$/i) ?? id!,
            metric: cell(/^metric$/i),
            start:
              s && said(s.value)
                ? { value: said(s.value)!, measuredOn: said(s.measured_on), how: said(s.how) }
                : baseline
                  ? { value: baseline, measuredOn: null, how: null }
                  : null,
            target: cell(/^target$/i),
            by: cell(/^(by|review date)$/i),
            measuredBy: cell(/^measured by$/i),
            processes: id ? living.filter((p) => p.objectives.includes(id)).map((p) => p.id) : [],
            at: d.path,
            line: r.line,
          });
        }
      }
  }

  // Roles: the `Roles` table of `Roles & Permissions`; in a project from before, the people of the map.
  const access = c.foundation('Roles & Permissions');
  const table = access ? access.tables.find((t) => /^role$/i.test(clean(t.header[0]))) : null;
  const ownRoles = !!table?.rows.some((r) => said(r.cells[0]));
  const part = (name: string) => ({
    responsible: living.filter((p) => p.responsible.some((r) => same(r, name))).map((p) => p.id),
    participates: living.filter((p) => p.roles.some((r) => same(r, name)) && !p.responsible.some((r) => same(r, name))).map((p) => p.id),
  });
  const roles: RoleRead[] = ownRoles
    ? table!.rows
        .filter((r) => said(r.cells[0]))
        .map((r) => {
          const cell = (re: RegExp) => {
            const i = colOf(table!.header, re);
            return i < 0 ? null : said(r.cells[i]);
          };
          return {
            name: clean(r.cells[0]),
            answersFor: cell(/^answers for$/i),
            heldIn: cell(/^held in$/i),
            outside: /^outside$/i.test(cell(/^held in$/i) ?? ''),
            ...part(clean(r.cells[0])),
            at: access!.path,
            line: r.line,
          };
        })
    : (toBe?.people ?? [])
        .filter((r) => said(r.role))
        .map((r) => ({
          name: clean(r.role),
          answersFor: said(r.does),
          heldIn: null,
          outside: false,
          ...part(clean(r.role)),
          at: toBe!.path,
          line: lineIn(toBe!.path, r.role),
        }));

  // What each lacks. Nothing of it is asked of a file with its name from before.
  for (const o of objectives.filter((x) => x.id)) {
    const missing = (what: string) => say('missing', o.id!, o.at, o.line, `"${o.name}" (${o.id}) ${what}`);
    if (!o.target) missing('has no target');
    if (!o.by) missing('has no date');
    if (!o.measuredBy) missing('does not say how it is measured');
    if (!o.start && asIs && !isOldMapFile(asIs.path) && asIs.notApplicable === null) missing('has no starting value in the Initial Assessment');
    if (fresh && living.length && !o.processes.length) missing('is served by no process');
  }
  if (fresh)
    for (const p of processes) {
      const tell = (kind: BusinessFinding['kind'], what: string) => say(kind, p.id, p.at, p.line, `"${p.name}" (${p.id}) ${what}`);
      if (p.planned) {
        if (p.state === 'planned') tell('contradiction', 'has a version planned over one that is itself planned: write it as one');
        if (p.version !== null && p.planned.version <= p.version)
          tell('contradiction', `plans version ${p.planned.version}, and the current one is ${p.version}`);
        if (!p.planned.change) tell('missing', `does not name the development that asks for version ${p.planned.version}`);
      }
      if (p.mark === 'dropped') continue;
      if (p.responsible.length > 1) tell('contradiction', `has ${p.responsible.length} responsible roles: one answers for it, the rest take part`);
      for (const r of p.responsible)
        if (roles.some((x) => x.outside && same(x.name, r))) tell('contradiction', `is answered for by ${r}, who is not of the business`);
      for (const r of [...new Set([...p.responsible, ...p.roles])]) {
        if (!SYSTEM.test(r) && ownRoles && !roles.some((x) => same(x.name, r)))
          tell('contradiction', `names the role ${r}, which Roles does not have; if it is not of the business, add it with \`outside\` in Held in`);
      }
      const lacks = [
        !p.startsWith && 'what starts it',
        !p.responsible.length && 'who answers for it',
        !p.roles.length && 'who takes part',
        !p.result && 'the result it leaves',
        !p.objectives.length && 'the objective it serves',
        p.version === null && 'its version',
        !p.state && 'whether it is planned or current',
        !p.confirmedBy && 'who confirmed it',
      ].filter(Boolean);
      if (lacks.length) tell('missing', `does not say ${lacks.join(', ')}`);
      const people = new Set([...p.responsible, ...p.roles].filter((r) => !SYSTEM.test(r)).map((r) => r.toLowerCase()));
      if (people.size > 1 && !p.steps.length) tell('missing', `is done by ${people.size} roles and has no steps`);
    }
  if (ownRoles && fresh && living.length) {
    const shape = (r: RoleRead) => JSON.stringify([r.responsible, r.participates]);
    roles.forEach((r, i) => {
      if (r.outside) return;
      if (!r.answersFor) say('missing', r.name, r.at, r.line, `the role ${r.name} does not say what it answers for`);
      if (!r.responsible.length && !r.participates.length) {
        say('missing', r.name, r.at, r.line, `the role ${r.name} takes part in no process`);
        return;
      }
      const twin = roles.slice(0, i).find((x) => !x.outside && shape(x) === shape(r));
      if (twin)
        say('missing', r.name, r.at, r.line, `the roles ${twin.name} and ${r.name} do exactly the same: say what tells them apart, or make them one`);
    });
  }
  if (asIs && !isOldMapFile(asIs.path)) {
    if (asIs.notApplicable === '')
      say('missing', 'initial-assessment', asIs.path, 1, 'the Initial Assessment is not applicable, and does not say why');
    if (asIs.notApplicable === null) {
      if (!asIs.asOf) say('missing', 'initial-assessment', asIs.path, 1, 'the Initial Assessment does not say the date it describes (`as_of`)');
      const confirmed = new Set(asIs.processes.filter((p) => said(p.fields.confirmed_by)).map((p) => p.id));
      for (const id of new Set(asIs.processes.map((p) => p.id)))
        if (!confirmed.has(id))
          say(
            'missing',
            id,
            asIs.path,
            lineIn(asIs.path, id),
            `"${asIs.processes.find((p) => p.id === id)!.name}" (${id}) was confirmed by nobody who does it`,
          );
    }
  }
  return { objectives, roles, processes, findings };
}
