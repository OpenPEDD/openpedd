// org: a hierarchical organization chart (MKT-15): a box per role with how many hold it, reporting
// lines, and each manager's span of control; as-is and to-be side by side (FR-VEW-14).
import { clean, loose, view } from './common.js';
import { prep } from './prep.js';
import type { Loose, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import type { Spec } from '../spec.js';

/** One side of the Business Map, as-is or to-be. */
type BusinessMap = NonNullable<Spec['businessMap']>;
type Side = NonNullable<BusinessMap['asIs']> | NonNullable<BusinessMap['toBe']>;

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const bm = model.businessMap;
  const dir = `${c.root}/foundations/business-map/`;
  const sides = ([['as-is', bm?.asIs], ['to-be', bm?.toBe]] as [string, Side | null | undefined][]).filter((s): s is [string, Side] => !!s[1] && s[1].people.some((p) => p.role));
  if (!sides.length) return { view: view({ sources: [dir], empty: { artifact: 'People of the Business Map', fill: '`/map --business` draws it: a `People` table `Role` · `How many` · `Reports to` · `Does`' } }), loose: [] };
  const nodes: ViewNode[] = [], edges: ViewEdge[] = [], out: Loose[] = [];
  const rolesOf = (f: Side | null | undefined) => new Set((f?.people ?? []).map((p) => clean(p.role)).filter(Boolean));
  // `sides` is not empty, so the Business Map was read.
  const map = bm!;
  const asIs = rolesOf(map.asIs), toBe = rolesOf(map.toBe);
  for (const [side, f] of sides) {
    const roles = rolesOf(f);
    const line = (role: string) => Math.max(1, f.headings.find((h) => h.text === 'People')?.line ?? 1);
    for (const p of f.people) {
      const role = clean(p.role);
      if (!role) continue;
      // Answering to two (`A · B`): the first is its line; the rest, a dotted line (functional reporting).
      const [boss = '', ...also] = clean(p.reports_to ?? '').split(/\s+·\s+/);
      const span = f.people.filter((x) => clean(x.reports_to ?? '').split(/\s+·\s+/)[0] === role).length;
      const status = side === 'to-be' && map.asIs && !asIs.has(role) ? 'new' : side === 'as-is' && map.toBe && toBe.size && !toBe.has(role) ? 'gone' : undefined;
      nodes.push({ id: `org:${side}:${role}`, type: 'role', label: `${role} · ${side}`, status, group: side, at: f.path, line: line(role), how_many: clean(p.how_many ?? '') || undefined, does: clean(p.does ?? '') || undefined, span: span || undefined });
      if (!boss || boss === '—' || boss === '-') continue;
      for (const [i, b] of [boss, ...also].entries()) {
        if (!roles.has(b)) { out.push(loose('org', 'unknown-role', { id: `org:${side}:${role}`, says: role, path: f.path, line: line(role), message: `reports to \`${b}\`, a role the ${side} does not have` })); continue; }
        edges.push({ from: `org:${side}:${role}`, to: `org:${side}:${b}`, type: i ? 'also reports to' : 'reports to', at: f.path, line: line(role) });
      }
    }
  }
  return { view: view({ sources: sides.map(([, f]) => f.path), nodes, edges }), loose: out };
}
