// activity: a UML activity diagram per business process (MKT-14): one initial node at `Starts with`,
// each step an action in its role's partition, a decision where an alternate leaves with each guard and
// `[else]` on the main path, an alternate returning to the step its `Ends in` names, steps `3a` · `3b`
// between a fork and a join, and one final node per way the process ends (FR-VEW-15, DEC-47). An object
// node per business entity a step leaves in a state (`Object`, FR-VEW-22). The partitions also as a
// table of lanes.

import type { AsIsFile, BusinessRow, MapProcess, ProcessTable, ToBeFile } from '../model/business-map.js';
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import type { Loose, Matrix, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { clean, loose, view } from './common.js';

/** A business entity a step leaves in a state. */
export interface StepObject {
  id: string;
  state: string | null;
}

/** A process with its steps, on one side of the map. */
interface WithSteps {
  side: string;
  file: AsIsFile | ToBeFile;
  p: MapProcess;
  row: MapProcess | undefined;
  steps: ProcessTable;
  alts: ProcessTable | undefined;
}

const roleList = (s: string): string[] =>
  clean(s)
    .split(/\s*(?:·|,|;|\/)\s*/)
    .filter(Boolean);
const PARALLEL = /^(\d+)[a-z]$/i;

/** The objects of a step's `Object` cell: `ENT-nn · state`, several separated by `;`. */
export function objectsOf(cell: string | null | undefined): StepObject[] {
  return String(cell ?? '')
    .split(';')
    .map((part): StepObject | null => {
      const id = part.match(/\bENT-\d+\b/)?.[0];
      if (!id) return null;
      const after = part
        .slice(part.indexOf(id) + id.length)
        .replace(/\]\([^)]*\)/g, '')
        .replace(/[`\][*]/g, '');
      const state = after.includes('·') ? after.slice(after.indexOf('·') + 1).trim() : '';
      return { id, state: state || null };
    })
    .filter((o): o is StepObject => !!o);
}

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const bm = model.businessMap;
  const dir = `${c.root}/foundations/business-map/`;
  const withSteps: WithSteps[] = [];
  for (const [side, f] of [
    ['as-is', bm?.asIs],
    ['to-be', bm?.toBe],
  ] as [string, AsIsFile | ToBeFile | null | undefined][]) {
    for (const p of f?.processes ?? []) {
      const steps = p.tables.find((t) => t.header.some((h) => /^step$/i.test(h)) && t.header.some((h) => /^does$/i.test(h)));
      if (!steps) continue;
      const row = f!.processes.find((x) => x.id === p.id && !x.tables.length);
      const altsOf = (ts: ProcessTable[]) => ts.find((t) => t.header.some((h) => /^flow$/i.test(h)) && t.header.some((h) => /^from$/i.test(h)));
      withSteps.push({ side, file: f!, p, row, steps, alts: altsOf(p.tables) });
      // The version planned next is drawn apart, beside the current one (DEC-58).
      const next = p.planned?.tables.find((t) => t.header.some((h) => /^step$/i.test(h)) && t.header.some((h) => /^does$/i.test(h)));
      if (next) {
        const fields = { ...p.fields, ...row?.fields, ...p.planned!.fields };
        withSteps.push({
          side: 'planned',
          file: f!,
          p: { ...p, fields },
          row: { ...(row ?? p), fields },
          steps: next,
          alts: altsOf(p.planned!.tables),
        });
      }
    }
  }
  if (!withSteps.length)
    return {
      view: view({
        sources: [dir],
        empty: {
          artifact: 'steps of a business process',
          fill: '`/specify --business`: under each `### PRC-nn · <name>`, a table `Step` · `Role` · `Does` · `Tool`',
        },
      }),
      loose: [],
    };
  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    matrix: Matrix[] = [],
    out: Loose[] = [];
  for (const { side, file, p, row, steps, alts } of withSteps) {
    const g = `${side}:${p.id}`;
    const id = (x: string) => `act:${g}:${x}`;
    const line = Math.max(1, file.headings.find((h) => h.text.includes(p.id))?.line ?? 1);
    const at = { at: file.path, line };
    const flag = (kind: string, message: string) => out.push(loose('activity', kind, { id: p.id, says: p.name, path: file.path, line, message }));
    const roles = new Set(roleList(row?.fields.roles ?? p.fields.roles ?? ''));
    const rows = steps.rows.filter((r) => clean(r.step));
    const stepIds = new Set(rows.map((r) => clean(r.step)));
    const laneOf = new Map(rows.map((r) => [clean(r.step), clean(r.role ?? '') || undefined]));
    // With the system, a process starts as it does today: the to-be takes the as-is's `Starts with` when it has none.
    const today = bm?.asIs?.processes.find((x) => x.id === p.id && !x.tables.length);
    nodes.push({
      id: id('start'),
      type: 'initial',
      label: clean(row?.fields.starts_with ?? '') || clean(today?.fields.starts_with ?? '') || `${p.name} starts`,
      lane: laneOf.get(clean(rows[0]?.step ?? '')),
      group: g,
      ...at,
    });
    for (const r of rows) {
      const s = clean(r.step),
        role = clean(r.role ?? '');
      nodes.push({
        id: id(s),
        type: 'action',
        label: clean(r.does),
        lane: role || undefined,
        tool: clean(r.tool ?? '') || undefined,
        group: g,
        ...at,
      });
      if (roles.size && role && !roleList(role).every((x) => roles.has(x)))
        flag('unknown-role', `step ${s} is run by \`${role}\`, not among the process's roles`);
      objectsOf(r.object).forEach((o, k) => {
        const e = c.entities.get(o.id);
        if (!e) {
          flag('unknown-entity', `step ${s} names \`${o.id}\`, an entity that does not exist`);
          return;
        }
        if (o.state && !e.states.some((x) => x.name.replace(/`/g, '') === o.state))
          flag('unknown-state', `step ${s} leaves ${e.name} \`${o.state}\`, a state ${o.id} does not have`);
        const on = id(`obj-${s}-${k + 1}`);
        nodes.push({
          id: on,
          type: 'object',
          label: o.state ? `${e.name} [${o.state}]` : e.name,
          entity: o.id,
          state: o.state ?? undefined,
          lane: role || undefined,
          group: g,
          ...at,
        });
        edges.push({ from: id(s), to: on, type: 'object-flow', ...at });
      });
    }
    const leaves = new Map<string, { a: BusinessRow; n: number }[]>();
    (alts?.rows ?? []).forEach((a, i) => {
      const from = clean(a.from ?? '').replace(/^.*\./, '');
      if (!stepIds.has(from)) {
        flag('missing-end', `the alternate \`${clean(a.flow)}\` leaves from step \`${from}\`, which the process does not have`);
        return;
      }
      (leaves.get(from) ?? leaves.set(from, []).get(from)!).push({ a, n: i + 1 });
    });
    // An alternate's `Ends in` naming a step returns there: a loop when the step came before, a merge after.
    const returnsTo = (endsIn: string): string | null => {
      const m = clean(endsIn)
        .replace(/^(?:step|paso)\s+/i, '')
        .replace(/^.*\./, '');
      return stepIds.has(m) ? m : null;
    };
    /** After a step, its decision when an alternate leaves it; returns the node the main path goes on from. */
    const after = (s: string): string => {
      const list = leaves.get(s);
      if (!list) return id(s);
      const d = id(`decision-${s}`);
      nodes.push({ id: d, type: 'decision', label: '◇', lane: laneOf.get(s), group: g, ...at });
      edges.push({ from: id(s), to: d, type: 'next', ...at });
      for (const { a, n } of list) {
        const guard = clean(a.if ?? '');
        nodes.push({ id: id(`alt-${n}`), type: 'alternate', label: clean(a.what_changes ?? a.flow), lane: laneOf.get(s), group: g, ...at });
        edges.push({ from: d, to: id(`alt-${n}`), type: 'next', label: guard ? `[${guard}]` : clean(a.flow), ...at });
        const back = returnsTo(a.ends_in ?? '');
        if (back) {
          edges.push({ from: id(`alt-${n}`), to: id(back), type: 'next', label: 'returns', ...at });
          continue;
        }
        nodes.push({ id: id(`end-${n}`), type: 'final', label: clean(a.ends_in ?? '') || 'Ends', lane: laneOf.get(s), group: g, ...at });
        edges.push({ from: id(`alt-${n}`), to: id(`end-${n}`), type: 'next', ...at });
      }
      return d;
    };
    let prev = id('start');
    let fromDecision = false;
    const link = (to: string) => edges.push({ from: prev, to, type: 'next', ...(fromDecision ? { label: '[else]' } : {}), ...at });
    for (let i = 0; i < rows.length; i++) {
      const s = clean(rows[i].step);
      const par = s.match(PARALLEL);
      if (!par) {
        link(id(s));
        prev = after(s);
        fromDecision = prev !== id(s);
        continue;
      }
      // Steps `3a` · `3b` run in parallel: a fork before them, a join after them.
      const branch: string[] = [];
      while (i < rows.length && clean(rows[i].step).match(PARALLEL)?.[1] === par[1]) branch.push(clean(rows[i++].step));
      i--;
      const fork = id(`fork-${par[1]}`),
        join = id(`join-${par[1]}`);
      nodes.push({ id: fork, type: 'fork', label: '', lane: laneOf.get(branch[0]), group: g, ...at });
      link(fork);
      for (const b of branch) {
        edges.push({ from: fork, to: id(b), type: 'next', ...at });
        const last = after(b);
        edges.push({ from: last, to: join, type: 'next', ...(last !== id(b) ? { label: '[else]' } : {}), ...at });
      }
      nodes.push({ id: join, type: 'join', label: '', lane: laneOf.get(branch[0]), group: g, ...at });
      prev = join;
      fromDecision = false;
    }
    nodes.push({ id: id('end'), type: 'final', label: 'Ends', lane: laneOf.get(clean(rows[rows.length - 1]?.step ?? '')), group: g, ...at });
    link(id('end'));
    const lanes = [...new Set(rows.map((r) => clean(r.role ?? '')).filter(Boolean))];
    matrix.push({
      id: g,
      title: `${p.id} · ${p.name} (${side})`,
      group: g,
      rows: rows.map((r) => clean(r.step)),
      cols: [...lanes, 'Tool'],
      cells: rows.map((r) => [...lanes.map((l) => (clean(r.role ?? '') === l ? clean(r.does) : '')), clean(r.tool ?? '')]),
      ...at,
    });
  }
  const srcs = [...new Set(withSteps.map((x) => x.file.path))];
  return { view: view({ sources: srcs, nodes, edges, matrix }), loose: out };
}
