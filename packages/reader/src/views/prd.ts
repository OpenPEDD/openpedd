// prd: per PRD, its use cases (roles × actions), its flows as flowcharts, and the transitions it touches.

import { endText, flowForm, flowText } from '../model/flow-form.js';
import { prdDocument } from '../model/prd-document.js';
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import type { Loose, Matrix, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { at, clean, code, colOf, flowsOf, idsIn, isId, loose, view } from './common.js';
import { stateName } from './entities.js';
import { permissionsOf, scopeOf, unknownCells } from './security.js';
import { stateId } from './states.js';

/** A flow of a PRD, `### F<n> · <name>`, with its steps. */

const OLD_AC = /^AC-[A-Z]{2,6}-\d+$/;

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  if (!model.prds.length)
    return {
      view: view({ sources: [`${c.root}/modules/`], empty: { artifact: 'PRD', fill: '`specify` writes `modules/<module>/prd.md`' } }),
      loose: [],
    };

  const perms = permissionsOf(c);
  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [],
    matrix: Matrix[] = [];
  for (const prd of model.prds) {
    const doc = c.docOf.get(prd.path);
    if (!doc) continue;
    const mod = prd.module;
    const group = prd.path;
    const nid = (x: string) => `${mod}:${x}`;

    // Level 1 (FR-VEW-10): the module and its PRD, with its requirements counted by status.
    const counts: Record<string, number> = {};
    for (const r of prd.requirements) counts[r.status || 'no status'] = (counts[r.status || 'no status'] || 0) + 1;
    nodes.push({ id: `module:${mod}`, type: 'module', label: mod, group: 'modules', level: 1, at: at(prd.path, null), line: 1 });
    nodes.push({
      id: `prd:${prd.path}`,
      type: 'prd',
      label: `${prd.title || prd.path} · ${prd.requirements.length} requirements`,
      status: prd.status || undefined,
      group,
      level: 1,
      at: at(prd.path, null),
      line: 1,
      requirements: Object.entries(counts)
        .sort()
        .map(([k, v]) => `${v} ${k}`),
      title: prd.title || null,
      description: (prd as { description?: string }).description || null,
      document: prdDocument(c.byPath.get(prd.path)?.text ?? ''),
    });
    edges.push({ from: `module:${mod}`, to: `prd:${prd.path}`, type: 'has', at: prd.path, line: 1 });

    // Flows: one `### F<n> · <name>` each, with its `Step · Role · Does` table.
    const flows = new Map(flowsOf(doc).map((f) => [f.n, f]));
    for (const f of flows.values()) {
      nodes.push({ id: nid(f.n), type: 'flow', label: `${f.n} · ${f.name}`, group, at: at(prd.path, f.anchor), line: f.line });
      edges.push({ from: `prd:${prd.path}`, to: nid(f.n), type: 'has', at: prd.path, line: f.line });
      f.steps.forEach((s, i) => {
        nodes.push({
          id: nid(`${f.n}.${s.n}`),
          type: 'step',
          label: clean(s.does),
          role: s.role && s.role !== '—' ? s.role : null,
          group,
          at: at(prd.path, f.anchor),
          line: s.line,
        });
        edges.push(
          i === 0
            ? { from: nid(f.n), to: nid(`${f.n}.${s.n}`), type: 'starts', at: prd.path, line: s.line }
            : { from: nid(`${f.n}.${f.steps[i - 1].n}`), to: nid(`${f.n}.${s.n}`), type: 'next', at: prd.path, line: s.line },
        );
      });
    }
    // The alternatives and exceptions of a use case with its form (DEC-59): each with its own steps, back to the step it returns to.
    for (const f of flows.values()) {
      const has = (n: string | null) => f.steps.some((s) => s.n === n);
      for (const p of flowForm(flowText(doc.lines, f.line))?.paths ?? []) {
        const id = nid(`${f.n}.${p.id}`),
          where = { at: at(prd.path, f.anchor), line: f.line + p.line };
        const tell = (message: string) =>
          out.push(
            loose('prd', 'missing-end', { id: `${f.n}.${p.id}`, says: p.name || `${f.n}.${p.id}`, path: prd.path, line: where.line, message }),
          );
        nodes.push({
          id,
          type: p.kind,
          label: `${p.id} · ${p.name}`,
          group,
          ...where,
          changes: p.steps.map((s) => s.does).join(' · '),
          ends: endText(p.end),
        });
        edges.push({ from: nid(`${f.n}.${p.step}`), to: id, type: 'leaves', at: prd.path, line: where.line });
        if (!has(p.step)) tell(`leaves from \`${f.n}.${p.step}\`, a step no flow has`);
        let last = id;
        for (const [i, s] of p.steps.entries()) {
          const step = nid(`${f.n}.${s.n}`);
          nodes.push({ id: step, type: 'step', label: clean(s.does), role: s.role && s.role !== '—' ? s.role : null, group, ...where });
          edges.push({ from: last, to: step, type: i ? 'next' : 'starts', at: prd.path, line: where.line });
          last = step;
        }
        if (p.end?.how !== 'returns') continue;
        if (has(p.end.step)) edges.push({ from: last, to: nid(`${f.n}.${p.end.step}`), type: 'next', at: prd.path, line: where.line });
        else tell(`returns to \`${f.n}.${p.end.step}\`, a step no flow has`);
      }
    }
    // Alternate and exception flows written before: one table `Flow · From · What changes · Ends in`.
    const alt = doc.tables.find((t) => colOf(t.header, /^flow$/i) === 0 && colOf(t.header, /^from$/i) >= 0);
    alt?.rows.forEach((r, i) => {
      const name = clean(r.cells[0]),
        from = clean(r.cells[colOf(alt.header, /^from$/i)]);
      const id = nid(`${/^exception/i.test(name) ? 'X' : 'A'}${i + 1}`);
      nodes.push({
        id,
        type: /^exception/i.test(name) ? 'exception' : 'alternate',
        label: name,
        group,
        at: at(prd.path, alt.section?.anchor ?? null),
        line: r.line,
        changes: r.cells[colOf(alt.header, /what changes/i)] ?? '',
        ends: r.cells[colOf(alt.header, /ends in/i)] ?? '',
      });
      edges.push({ from: nid(from), to: id, type: 'leaves', at: prd.path, line: r.line });
      if (!nodes.some((n) => n.id === nid(from)))
        out.push(
          loose('prd', 'missing-end', { id: name, says: name, path: prd.path, line: r.line, message: `leaves from \`${from}\`, a step no flow has` }),
        );
    });

    // Requirements, and the flows that carry each.
    const reqT = doc.tables.find((t) => t.rows.some((r) => /^N?FR-/.test(clean(r.cells[0]))));
    const flowsCol = reqT ? colOf(reqT.header, /^flows?$/i) : -1;
    const criteriaCol = reqT ? colOf(reqT.header, /^criteria$/i) : -1;
    // A criterion is `FR-X-01.AC1` (ENT-04), or the earlier `AC-X-01` (FR-VEW-12).
    const acs = new Set(doc.tables.flatMap((t) => t.rows.map((r) => clean(r.cells[0]))).filter((x) => /\.AC\d+$/.test(x) || OLD_AC.test(x)));
    for (const r of reqT?.rows ?? []) {
      const id = clean(r.cells[0]);
      if (!isId(id)) continue;
      const req = prd.requirements.find((x) => x.id === id);
      nodes.push({
        id,
        type: id.startsWith('NFR') ? 'nfr' : 'fr',
        label: clean(req?.statement ?? r.cells[1]),
        status: req?.status ?? undefined,
        group,
        at: at(prd.path, reqT!.section?.anchor ?? null),
        line: r.line,
      });
      const carried = flowsCol >= 0 ? r.cells[flowsCol].match(/F\d+/g) || [] : [];
      for (const f of carried) edges.push({ from: id, to: nid(f), type: 'carried by', at: prd.path, line: r.line });
      if (flows.size && !carried.some((f) => flows.has(f)))
        out.push(
          loose('prd', 'no-flow', { id, says: clean(req?.statement ?? r.cells[1]), path: prd.path, line: r.line, message: 'no flow carries it' }),
        );
      const listed = criteriaCol >= 0 ? code(r.cells[criteriaCol]).map((x) => (x.includes('.') || OLD_AC.test(x) ? x : `${id}.${x}`)) : [];
      if (id.startsWith('FR') && !listed.some((x) => acs.has(x)) && ![...acs].some((x) => x.startsWith(`${id}.`)))
        out.push(
          loose('prd', 'no-criterion', {
            id,
            says: clean(req?.statement ?? r.cells[1]),
            path: prd.path,
            line: r.line,
            message: 'no acceptance criterion proves it',
          }),
        );
    }

    // The transitions it touches: `Entity · From · To · Flow`, each a row of the entity's `Transitions`.
    const st = doc.tables.find((t) => colOf(t.header, /^entity$/i) >= 0 && colOf(t.header, /^from$/i) >= 0 && colOf(t.header, /^to$/i) >= 0);
    for (const r of st?.rows ?? []) {
      const t = st!;
      const ent = idsIn(r.cells[colOf(t.header, /^entity$/i)])[0];
      const from = stateName(r.cells[colOf(t.header, /^from$/i)]),
        to = stateName(r.cells[colOf(t.header, /^to$/i)]);
      const flow = (r.cells[colOf(t.header, /^flow$/i)] ?? '').match(/F\d+/g) || [];
      const e = ent ? c.entities.get(ent) : undefined;
      if (!e?.transitions.some((t) => stateName(t.from) === from && stateName(t.to) === to)) {
        out.push(
          loose('prd', 'unknown-transition', {
            id: ent || clean(r.cells[0]),
            says: e?.name ?? clean(r.cells[0]),
            path: prd.path,
            line: r.line,
            message: `the transition ${from} → ${to} is not among ${e ? `the transitions of ${e.name}` : 'the transitions of any entity'}`,
          }),
        );
        continue;
      }
      for (const s of [from, to])
        nodes.push({
          id: stateId(ent, s),
          type: 'state',
          label: s,
          group,
          entity: ent,
          at: at(e.path, null),
          line: e.states.find((x) => stateName(x.name) === s)?.line ?? e.line,
        });
      edges.push({
        from: stateId(ent, from),
        to: stateId(ent, to),
        type: 'transition',
        label: flow.join(' · ') || undefined,
        at: prd.path,
        line: r.line,
      });
      for (const f of flow) edges.push({ from: nid(f), to: stateId(ent, to), type: 'moves', at: prd.path, line: r.line });
    }

    // The actions a PRD names (DEC-69): who may do each is drawn from `Roles & Permissions`, never written here.
    const acts = doc.tables.find((t) => t.section?.text === 'Actions' && /^action$/i.test(clean(t.header[0])));
    if (acts) {
      const rows = acts.rows.map((r) => ({ action: clean(r.cells[0]), line: r.line })).filter((r) => r.action);
      if (perms) {
        matrix.push({
          id: prd.path,
          title: `Use cases · ${prd.title || mod}`,
          group,
          rows: rows.map((r) => r.action),
          cols: perms.roles,
          cells: rows.map((r) => perms.roles.map((role) => perms.cells[r.action]?.[role] ?? '')),
          at: at(prd.path, acts.section!.anchor),
          line: acts.line,
        });
        for (const r of rows)
          if (!perms.actions.includes(r.action))
            out.push(
              loose('prd', 'unknown-action', {
                id: prd.path,
                says: prd.title || mod,
                path: prd.path,
                line: r.line,
                message: `the action \`${r.action}\` is not in Roles & Permissions`,
              }),
            );
      }
    }

    // Before DEC-69: a `Permissions` matrix in the PRD, still read. `pedd check` warns that it repeats Roles & Permissions.
    const pt = acts ? undefined : doc.tables.find((t) => t.section?.text === 'Permissions' && /^action$/i.test(clean(t.header[0])));
    if (pt) {
      // A PRD writes its columns as `Roles & Permissions` does, short or whole: both are its roles.
      const cellOf = (x: string | undefined) => {
        const v = clean(x ?? '');
        return /^group$/i.test(v) ? scopeOf('group') : v;
      };
      const roles = pt.header.slice(1).map((h) => perms?.roleOf(h) ?? clean(h));
      matrix.push({
        id: prd.path,
        title: `Use cases · ${prd.title || mod}`,
        group,
        rows: pt.rows.map((r) => clean(r.cells[0])),
        cols: roles,
        cells: pt.rows.map((r) => roles.map((_, i) => cellOf(r.cells[i + 1]))),
        at: at(prd.path, pt.section!.anchor),
        line: pt.line,
      });
      if (perms) {
        for (const role of roles.filter((x) => !perms.roles.includes(x)))
          out.push(
            loose('prd', 'unknown-role', {
              id: prd.path,
              says: prd.title || mod,
              path: prd.path,
              line: pt.line,
              message: `the role \`${role}\` is not in Roles & Permissions`,
            }),
          );
        for (const r of pt.rows) {
          const action = clean(r.cells[0]);
          const unknown = unknownCells(
            roles,
            roles.map((_, i) => cellOf(r.cells[i + 1]).toLowerCase()),
          );
          if (unknown) out.push(loose('prd', 'unknown-cell', { id: prd.path, says: action, path: prd.path, line: r.line, message: unknown }));
          if (!perms.actions.includes(action))
            out.push(
              loose('prd', 'unknown-action', {
                id: prd.path,
                says: prd.title || mod,
                path: prd.path,
                line: r.line,
                message: `the action \`${action}\` is not in Roles & Permissions`,
              }),
            );
        }
      }
    }
  }
  return { view: view({ sources: model.prds.map((p) => p.path), nodes, edges, matrix }), loose: out };
}
