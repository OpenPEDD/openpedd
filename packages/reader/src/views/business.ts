// business: roles × business processes, as-is and to-be, each process with its mark and the module
// that takes it; and each business use case with the processes that realize it (FR-VEW-21); from the
// `Business Map` (map, business mode).

import type { AsIsFile, ToBeFile } from '../model/business-map.js';
import { isOldMapFile } from '../model/business-map.js';
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import type { Doc, Loose, Matrix, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { clean, loose, readDoc, view } from './common.js';

const roleList = (s: string): string[] =>
  clean(s)
    .split(/\s*(?:·|,|;|\/)\s*/)
    .filter(Boolean);

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const bm = model.businessMap;
  const dir = `${c.root}/foundations/business-map/`;
  if (!bm)
    return {
      view: view({
        sources: [dir],
        empty: { artifact: 'Business Map', fill: '`/map --business` draws it: `initial-assessment.md` and `processes.md`' },
      }),
      loose: [],
    };

  const files = {
    asIs: bm.asIs && readDoc(bm.asIs.path, c.byPath.get(bm.asIs.path)?.text),
    toBe: bm.toBe && readDoc(bm.toBe.path, c.byPath.get(bm.toBe.path)?.text),
  };
  const lineIn = (doc: Doc | null, id: string) => (doc ? Math.max(1, doc.lines.findIndex((l) => l.includes(id)) + 1) : 1);
  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [],
    matrix: Matrix[] = [];
  // A module the index lists as `unmapped` exists: it waits for its PRD (RULE-30, FR-VEW-20).
  const known = new Set([
    ...c.modules.keys(),
    ...c.unmapped.keys(),
    ...[...c.modules.values(), ...c.unmapped.values()].map((m) => m.code).filter((x): x is string => !!x),
  ]);

  for (const [side, file] of [
    ['as-is', bm.asIs],
    ['to-be', bm.toBe],
  ] as [string, AsIsFile | ToBeFile | null][]) {
    if (!file) continue;
    const doc = side === 'as-is' ? files.asIs : files.toBe;
    const procs = file.processes;
    const roles = [...new Set(procs.flatMap((p) => roleList(p.fields.roles ?? p.fields.role ?? '')))].sort();
    if (procs.length)
      matrix.push({
        id: side,
        title: side === 'as-is' ? 'How it works today' : 'How it will work',
        group: side,
        rows: procs.map((p) => p.id),
        cols: roles,
        cells: procs.map((p) =>
          roles.map((r) => (roleList(p.fields.roles ?? p.fields.role ?? '').includes(r) ? (side === 'to-be' ? p.mark || 'runs' : 'runs') : '')),
        ),
        at: file.path,
        line: 1,
      });
    for (const r of roles) nodes.push({ id: `role:${r}`, type: 'role', label: r, group: 'roles', at: file.path, line: 1 });
    for (const p of procs)
      for (const r of roleList(p.fields.roles ?? p.fields.role ?? ''))
        edges.push({ from: `role:${r}`, to: p.id, type: side === 'as-is' ? 'runs' : 'will run', at: file.path, line: lineIn(doc, p.id) });
  }
  for (const p of bm.processes) {
    const doc = p.asIs ? files.asIs : files.toBe;
    // A process is read from the file it is in: `asIs` says which.
    const path = p.asIs ? bm.asIs!.path : bm.toBe!.path;
    nodes.push({
      id: p.id,
      type: 'prc',
      label: p.name || p.id,
      status: p.mark ?? (bm.toBe && (p.asIs || isOldMapFile(bm.toBe.path)) ? 'unmarked' : null) ?? undefined,
      group: p.module || 'processes',
      at: path,
      line: lineIn(doc, p.id),
    });
    if (!bm.toBe) continue;
    const tline = lineIn(files.toBe, p.id);
    // A process born with the project was not assessed: there is nothing to mark it against (DEC-58).
    if (!p.mark && (p.asIs || isOldMapFile(bm.toBe.path)))
      out.push(
        loose('business', 'no-mark', {
          id: p.id,
          says: p.name || p.id,
          path: bm.toBe.path,
          line: tline,
          message: 'Processes gives it no mark: `kept`, `changed`, `taken` or `dropped`',
        }),
      );
    if (p.module) {
      const m = clean(p.module);
      if (!known.has(m))
        out.push(
          loose('business', 'unknown-module', {
            id: p.id,
            says: p.name || p.id,
            path: bm.toBe.path,
            line: tline,
            message: `taken by \`${m}\`, a module that does not exist`,
          }),
        );
      nodes.push({ id: `module:${m}`, type: 'module', label: m, group: m, at: c.modules.get(m)?.prds[0] ?? bm.toBe.path, line: 1 });
      edges.push({ from: p.id, to: `module:${m}`, type: 'taken by', at: bm.toBe.path, line: tline });
    }
  }
  // Business use cases: each with the processes that realize it; loose only once the as-is lists them.
  const ucs = bm.useCases ?? [];
  if (ucs.length) {
    const ucPath = bm.asIs?.path ?? bm.toBe!.path,
      ucDoc = bm.asIs ? files.asIs : files.toBe;
    const procIds = new Set(bm.processes.map((p) => p.id));
    for (const u of ucs) {
      const line = lineIn(ucDoc, u.id);
      nodes.push({ id: u.id, type: 'buc', label: u.name, status: u.kind ?? undefined, group: 'business use cases', at: ucPath, line });
      if (u.kind === 'core' && !u.actors.length)
        out.push(
          loose('business', 'no-business-actor', {
            id: u.id,
            says: u.name,
            path: ucPath,
            line,
            message: 'a `core` business use case with no business actor',
          }),
        );
      for (const p of u.processes) {
        if (!procIds.has(p)) continue; // an ID defined nowhere: the common check names it
        edges.push({ from: u.id, to: p, type: 'realized by', at: ucPath, line });
      }
    }
    const held = new Set(ucs.flatMap((u) => u.processes));
    for (const p of bm.processes)
      if (p.asIs && !held.has(p.id))
        out.push(
          loose('business', 'no-use-case', {
            id: p.id,
            says: p.name || p.id,
            path: bm.asIs!.path,
            line: lineIn(files.asIs, p.id),
            message: 'no business use case holds this process',
          }),
        );
  }
  return { view: view({ sources: [dir], nodes, edges, matrix }), loose: out };
}
