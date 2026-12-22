// use-cases: a UML use case diagram (MKT-14): roles as actors, each module as the system boundary, each
// main flow as a use case associated with the roles of its steps, an «include» to each flow a step
// names, and each alternate or exception flow as an «extend» of the flow it leaves from (FR-VEW-16);
// before them, the business use cases inside the business's boundary with their business actors (FR-VEW-21),
// and the «include» and «extend» between them (FR-VEW-23).

import { flowForm, flowText } from '../model/flow-form.js';
import { prep } from '../model/prep.js';
import type { Prd, Spec } from '../model/spec.js';
import type { Doc, Loose, PrdFlow, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { clean, colOf, flowsOf, loose, view } from './common.js';

/** A flow of a PRD, `### F<n> · <name>`, with its steps. */
interface Flow extends PrdFlow {
  module: string;
  prd: Prd;
  doc: Doc;
}

const roleList = (s: string): string[] =>
  clean(s)
    .split(/\s*(?:·|,|;|\/)\s*/)
    .filter((x) => x && x !== '—' && x !== '-');

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const flows = new Map<string, Flow>(); // `${module}:F1` → { module, n, name, prd, line, anchor, steps }
  for (const prd of model.prds) {
    const doc = c.docOf.get(prd.path);
    if (!doc) continue;
    for (const f of flowsOf(doc)) flows.set(`${prd.module}:${f.n}`, { ...f, module: prd.module, prd, doc });
  }
  const ucs = model.businessMap?.useCases ?? [];
  if (!flows.size && !ucs.length)
    return {
      view: view({
        sources: [`${c.root}/modules/`],
        empty: { artifact: 'flows of a PRD', fill: 'one `### F<n> · <name>` per flow in a PRD, with a table `Step` · `Role` · `Does`' },
      }),
      loose: [],
    };
  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [];
  // The business use case diagram first (FR-VEW-21): business actors outside the business, its use cases inside.
  // Set whenever there is a business use case: they are read from one of the two files.
  const ucPath = (model.businessMap?.asIs?.path ?? model.businessMap?.toBe?.path) as string;
  for (const u of ucs) {
    nodes.push({ id: `buc:${u.id}`, type: 'usecase', label: `${u.name}${u.kind ? ` · ${u.kind}` : ''}`, group: 'the business', at: ucPath, line: 1 });
    for (const a of u.actors) {
      nodes.push({ id: `bactor:${a}`, type: 'actor', label: a, group: 'business actors', at: ucPath, line: 1 });
      edges.push({ from: `bactor:${a}`, to: `buc:${u.id}`, type: 'uses', at: ucPath, line: 1 });
    }
  }
  // Between business use cases (FR-VEW-23): «include» from the base to what it always runs; «extend»
  // from the one that adds on a condition to its base, labelled with the condition.
  const bucs = new Set(ucs.map((u) => u.id));
  const ucLine = (id: string) => {
    const t = c.byPath.get(ucPath)?.text ?? '';
    return Math.max(1, t.split('\n').findIndex((l) => l.includes(id)) + 1);
  };
  for (const u of ucs) {
    for (const to of u.includes ?? []) {
      if (!bucs.has(to)) {
        out.push(
          loose('use-cases', 'missing-end', {
            id: `buc:${u.id}`,
            says: u.name,
            path: ucPath,
            line: ucLine(u.id),
            message: `includes \`${to}\`, a business use case that does not exist`,
          }),
        );
        continue;
      }
      edges.push({ from: `buc:${u.id}`, to: `buc:${to}`, type: '«include»', at: ucPath, line: ucLine(u.id) });
    }
    for (const x of u.extends ?? []) {
      if (!bucs.has(x.id)) {
        out.push(
          loose('use-cases', 'missing-end', {
            id: `buc:${u.id}`,
            says: u.name,
            path: ucPath,
            line: ucLine(u.id),
            message: `extends \`${x.id}\`, a business use case that does not exist`,
          }),
        );
        continue;
      }
      edges.push({
        from: `buc:${u.id}`,
        to: `buc:${x.id}`,
        type: '«extend»',
        ...(x.when ? { label: `[${x.when}]` } : {}),
        at: ucPath,
        line: ucLine(u.id),
      });
    }
  }
  const uc = (k: string) => `uc:${k}`;
  for (const [k, f] of flows) {
    nodes.push({ id: uc(k), type: 'usecase', label: `${f.n} · ${f.name}`, group: f.module, at: `${f.prd.path}#${f.anchor}`, line: f.line });
    const form = flowForm(flowText(f.doc.lines, f.line)),
      none = /^(none|ningun[oa]?)$/i;
    const roles = [
      ...new Set([
        ...roleList(form?.primary ?? ''),
        ...roleList(form?.secondary ?? ''),
        ...f.steps.flatMap((s) => roleList(s.role)),
        ...(form?.paths ?? []).flatMap((p) => p.steps.flatMap((s) => roleList(s.role))),
      ]),
    ].filter((r) => !none.test(r));
    // «extend»: each alternative or exception it writes with steps of its own (DEC-59).
    for (const p of form?.paths ?? []) {
      nodes.push({ id: `ext:${k}.${p.id}`, type: p.kind, label: p.name || p.id, group: f.module, at: f.prd.path, line: f.line + p.line });
      edges.push({ from: `ext:${k}.${p.id}`, to: uc(k), type: '«extend»', label: `at ${f.n}.${p.step}`, at: f.prd.path, line: f.line + p.line });
    }
    if (!roles.length)
      out.push(
        loose('use-cases', 'no-actor', {
          id: uc(k),
          says: `${f.n} · ${f.name}`,
          path: f.prd.path,
          line: f.line,
          message: 'no step names a role: the use case has no actor',
        }),
      );
    for (const r of roles) {
      nodes.push({ id: `actor:${r}`, type: 'actor', label: r, group: 'actors', at: f.prd.path, line: f.line });
      edges.push({ from: `actor:${r}`, to: uc(k), type: 'uses', at: f.prd.path, line: f.line });
    }
    // «include»: a step whose `Does` names another flow, `F2` or `<module> F2`.
    for (const s of [...f.steps, ...(form?.paths ?? []).flatMap((p) => p.steps.map((x) => ({ ...x, line: f.line + p.line })))])
      for (const m of clean(s.does).matchAll(/(?:\b([a-z][\w-]*)\s+)?\bF(\d+)\b/g)) {
        const mod = m[1] && c.modules.has(m[1]) ? m[1] : f.module;
        const target = `${mod}:F${m[2]}`;
        if (target === k) continue;
        if (!flows.has(target)) {
          out.push(
            loose('use-cases', 'missing-end', {
              id: uc(k),
              says: `${f.n} · ${f.name}`,
              path: f.prd.path,
              line: s.line,
              message: `step ${s.n} names \`${mod === f.module ? '' : `${mod} `}F${m[2]}\`, a flow that does not exist`,
            }),
          );
          continue;
        }
        edges.push({ from: uc(k), to: uc(target), type: '«include»', label: `at ${f.n}.${s.n}`, at: f.prd.path, line: s.line });
      }
  }
  // «extend»: each alternate or exception flow, at the step it leaves from.
  for (const prd of model.prds) {
    const doc = c.docOf.get(prd.path);
    const alt = doc?.tables.find((t) => colOf(t.header, /^flow$/i) === 0 && colOf(t.header, /^from$/i) >= 0);
    alt?.rows.forEach((r, i) => {
      const name = clean(r.cells[0]),
        from = clean(r.cells[colOf(alt.header, /^from$/i)]);
      const base = `${prd.module}:${from.split('.')[0]}`;
      if (!flows.has(base)) return; // the prd view marks it
      const id = `ext:${prd.module}:${i + 1}`;
      nodes.push({ id, type: /^exception/i.test(name) ? 'exception' : 'alternate', label: name, group: prd.module, at: prd.path, line: r.line });
      edges.push({ from: id, to: uc(base), type: '«extend»', label: `at ${from}`, at: prd.path, line: r.line });
    });
  }
  return {
    view: view({ sources: [...new Set([...(ucPath && ucs.length ? [ucPath] : []), ...[...flows.values()].map((f) => f.prd.path)])], nodes, edges }),
    loose: out,
  };
}
