// context: C4 levels 1 and 2. The system, the roles that use it, its apps and packages, and the
// external services each talks to; from workspace.yaml's components, .pedd/stack.json and `Integrations`.

import type { Prep } from '../model/prep.js';
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import type { Loose, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { at, clean, loose, rowsOf, tableUnder, view } from './common.js';
import { permissionsOf } from './security.js';

/** A technology of the detected stack. */
export interface Technology {
  name: string;
  kind: string | null;
  file: string | null;
  component: string | null;
}
/** A component of workspace.yaml: an app or a package (parsed YAML, so loosely typed). */
interface Component {
  path: string;
  modules?: unknown[];
  [field: string]: unknown;
}

/** The detected stack as a list of { name, kind, file, component }, whichever shape `.pedd/stack.json` takes. */
function stackOf(stack: any): Technology[] {
  if (!stack) return [];
  const list = Array.isArray(stack)
    ? stack
    : Array.isArray(stack.technologies)
      ? stack.technologies
      : Object.entries(stack).map(([kind, v]) => ({ kind, ...(typeof v === 'object' ? v : { name: v }) }));
  return list
    .filter((t: any) => t?.name)
    .map(
      (t: any): Technology => ({
        name: String(t.name),
        kind: t.kind ? String(t.kind) : null,
        file: t.file ? String(t.file) : null,
        component: t.component ? String(t.component) : null,
      }),
    );
}

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const ws = c.sources.workspace || {};
  const components: Component[] = (Array.isArray(ws.components) ? ws.components : []).filter((x: Component) => x?.path);
  const stack = stackOf(c.sources.stack);
  const integ = c.foundation('Integrations');
  const providersT =
    integ && (tableUnder(integ, 'Providers', ['Provider']) ?? integ.tables.find((t) => t.header.some((h) => /^provider$/i.test(clean(h)))));
  const providers = rowsOf(providersT)
    .map((r) => ({
      id: clean(r['int-nn'] ?? r.id ?? r.int ?? Object.values(r)[0]),
      name: clean(r.provider),
      usedFor: r['used for'] ?? '',
      usedBy: clean(r['used by'] ?? ''),
      line: r.line,
    }))
    .filter((p) => p.name);
  const perms = permissionsOf(c);
  const quality = qualitiesOf(c);
  const srcs = ['workspace.yaml', c.sources.stack ? '.pedd/stack.json' : null, integ?.path].filter((x): x is string => !!x);
  if (!components.length && !stack.length && !providers.length && !quality) {
    return {
      view: view({
        sources: srcs,
        empty: {
          artifact: '`components` in workspace.yaml · `.pedd/stack.json` · Integrations',
          fill: '`components` in `workspace.yaml`, `pedd doctor` for the stack, and the `Providers` table of `Integrations`',
        },
      }),
      loose: [],
    };
  }

  const system: string = ws.project || 'system';
  const nodes: ViewNode[] = [
    {
      id: `system:${system}`,
      type: 'system',
      label: system,
      group: 'system',
      at: 'workspace.yaml',
      line: 1,
      stack: stack.filter((t) => !t.component).map((t) => (t.kind ? `${t.kind}: ${t.name}` : t.name)),
    },
  ];
  const edges: ViewEdge[] = [],
    out: Loose[] = [];
  for (const r of perms?.roles ?? []) {
    nodes.push({ id: `role:${r}`, type: 'role', label: r, group: 'people', at: at(perms!.path, perms!.anchor), line: perms!.line });
    edges.push({ from: `role:${r}`, to: `system:${system}`, type: 'uses', at: perms!.path, line: perms!.line });
  }
  const pkgs = c.sources.packages || {};
  const byName = new Map(components.map((x): [string | null | undefined, string] => [pkgs[x.path]?.name, x.path]).filter(([n]) => n));
  for (const x of components) {
    const id = `component:${x.path}`;
    nodes.push({
      id,
      type: x.path.startsWith('apps/') ? 'app' : 'package',
      label: x.path,
      group: x.path.split('/')[0],
      at: 'workspace.yaml',
      line: c.sources.workspaceLines?.[x.path] ?? 1,
      modules: (x.modules || []).map(String),
      stack: stack.filter((t) => t.component === x.path).map((t) => (t.kind ? `${t.kind}: ${t.name}` : t.name)),
    });
    edges.push({ from: `system:${system}`, to: id, type: 'contains', at: 'workspace.yaml', line: c.sources.workspaceLines?.[x.path] ?? 1 });
    // Component → component, from the workspace graph: the packages each one depends on.
    for (const dep of pkgs[x.path]?.dependencies || [])
      if (byName.has(dep)) edges.push({ from: id, to: `component:${byName.get(dep)}`, type: 'depends on', at: `${x.path}/package.json`, line: 1 });
  }
  // Providers come from the `Integrations` foundation, so `integ` and its table are there.
  const integDoc = integ!,
    providersTable = providersT!;
  for (const p of providers) {
    const pid = p.id && /^INT-\d+$/.test(p.id) ? p.id : `provider:${p.name}`;
    nodes.push({
      id: pid,
      type: 'external',
      label: p.name,
      group: 'external',
      at: at(integDoc.path, providersTable.section?.anchor ?? null),
      line: p.line,
      usedFor: p.usedFor,
    });
    const users = p.usedBy.split(/\s*[·,]\s*/).filter(Boolean);
    const matched = users
      .map((u) => components.find((x) => x.path === u || x.path.split('/').pop() === u || pkgs[x.path]?.name === u))
      .filter((x): x is Component => !!x);
    if (users.length && matched.length < users.length) {
      const unknown = users.filter((u) => !components.some((x) => x.path === u || x.path.split('/').pop() === u || pkgs[x.path]?.name === u));
      if (components.length)
        out.push(
          loose('context', 'missing-end', {
            id: pid,
            says: p.name,
            path: integDoc.path,
            line: p.line,
            message: `\`Used by\` names ${unknown.map((u) => `\`${u}\``).join(', ')}, not among the components of workspace.yaml`,
          }),
        );
    }
    if (matched.length)
      for (const m of matched)
        edges.push({ from: `component:${m.path}`, to: pid, type: 'talks to', label: clean(p.usedFor) || undefined, at: integDoc.path, line: p.line });
    else edges.push({ from: `system:${system}`, to: pid, type: 'talks to', label: clean(p.usedFor) || undefined, at: integDoc.path, line: p.line });
  }
  return {
    view: view({ sources: [...srcs, quality?.path].filter((x): x is string => !!x), nodes, edges, matrix: quality ? [quality.matrix] : null }),
    loose: out,
  };
}

/** The system's qualities, the `NFR-SYS` table of `Quality Standards` (MKT-18): what the whole system shall be. */
function qualitiesOf(c: Prep) {
  const doc = c.foundation('Quality Standards');
  const t = doc?.tables.find((x) => /^nfr$/i.test(clean(x.header[0])));
  const rows = rowsOf(t).filter((r) => /^NFR-[A-Z]+-\d+$/.test(clean(r.nfr)));
  if (!rows.length) return null;
  const d = doc!,
    table = t!;
  return {
    path: d.path,
    matrix: {
      id: 'quality',
      title: "The system's qualities",
      group: 'quality',
      rows: rows.map((r) => clean(r.nfr)),
      cols: ['Quality', 'The system shall', 'Measured by'],
      cells: rows.map((r) => [clean(r.quality ?? ''), clean(r['the system shall'] ?? ''), clean(r['measured by'] ?? '')]),
      at: at(d.path, table.section?.anchor ?? null),
      line: table.line,
    },
  };
}
