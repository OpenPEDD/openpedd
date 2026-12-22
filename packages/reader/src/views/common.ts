// What every view builder shares: the IDs of a spec, its tables with their lines, and the shape of a view
// (ARCH-22). Nothing here reads a disk; every builder works on the model and the sources it is handed.

import type { Doc } from '../markdown.js';
import { clean, code, colOf } from '../markdown.js';

export type { Doc, DocHeading, DocRow, DocTable } from '../markdown.js';
export { clean, colOf, readDoc, tableUnder } from '../markdown.js';
export type { Citation, Definition, IdIndex, Row } from '../model/ids.js';
export { deltaFields, familyOf, ID, idIndex, idsIn, isId, lineOf, rowsOf } from '../model/ids.js';
export type { BranchSource, ViewSources } from '../model/sources.js';

/** A node of a view: its ID and type, and whatever its view adds. */
export interface ViewNode {
  id: string;
  type?: string;
  label?: string;
  status?: string | null;
  group?: string | null;
  at?: string;
  line?: number;
  [field: string]: unknown;
}
/** An edge of a view. */
export interface ViewEdge {
  from: string;
  to: string;
  type: string;
  label?: string;
  at?: string;
  line?: number | null;
  [field: string]: unknown;
}
/** One view, as `view()` sorts it. */
/** What a view with nothing to draw says is missing, and how to fill it. */
export interface ViewEmpty {
  artifact: string;
  fill: string;
}
/** A matrix of a view: rows by columns, each cell a string. */
export interface Matrix {
  id: string;
  title: string;
  group?: string;
  rows: string[];
  cols: string[];
  cells: string[][];
  at?: string;
  line?: number;
  [field: string]: unknown;
}
export interface View {
  sources: string[];
  nodes: ViewNode[];
  edges: ViewEdge[];
  matrix: Matrix[] | null;
  empty: ViewEmpty | null;
}
/** A loose item (RULE-27). */
export interface Loose {
  view: string;
  id: string;
  says: string;
  at: string;
  line: number;
  kind: string;
  message: string;
}

/** A PRD's flow: its `### F<n> · <name>` heading and the rows of its `Step · Role · Does` table. */
export interface PrdFlow {
  n: string;
  name: string;
  line: number;
  anchor: string;
  steps: { n: string; role: string; does: string; line: number }[];
}
const FLOW = /^F(\d+)\s+·\s+(.*)$/;

/** Every flow of a PRD, in the order written. */
export function flowsOf(doc: Doc): PrdFlow[] {
  return doc.headings.flatMap((h) => {
    const m = h.text.replace(/`/g, '').match(FLOW);
    if (!m) return [];
    const t = doc.tables.find((x) => x.section === h && colOf(x.header, /^step$/i) >= 0);
    const steps = t
      ? t.rows.map((r) => ({
          n: clean(r.cells[colOf(t.header, /^step$/i)]),
          role: clean(r.cells[colOf(t.header, /^role$/i)] ?? ''),
          does: r.cells[colOf(t.header, /^does$/i)] ?? '',
          line: r.line,
        }))
      : [];
    return [{ n: `F${m[1]}`, name: m[2], line: h.line, anchor: h.anchor, steps }];
  });
}

/** `path#anchor`: where a node opens. */
export const at = (path: string, anchor?: string | null): string => (anchor ? `${path}#${anchor}` : path);

/** A view, sorted so that the same files give the same bytes (NFR-VEW-01). */
export function view({
  sources = [],
  nodes = [],
  edges = [],
  matrix = null,
  empty = null,
}: {
  sources?: string[];
  nodes?: ViewNode[];
  edges?: ViewEdge[];
  matrix?: Matrix[] | null;
  empty?: ViewEmpty | null;
}): View {
  const byId = new Map<string, ViewNode>();
  for (const n of nodes) if (!byId.has(n.id)) byId.set(n.id, clean0(n));
  const seen = new Set<string>();
  const kept = edges
    .filter((e) => byId.has(e.from) && byId.has(e.to))
    .map(clean0)
    .filter((e) => {
      const k = `${e.from}|${e.to}|${e.type}|${e.label ?? ''}`;
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    });
  const cmp = (a: string, b: string) => (a < b ? -1 : a > b ? 1 : 0);
  return {
    sources: [...new Set(sources)].sort(),
    nodes: [...byId.values()].sort((a, b) => cmp(a.id, b.id)),
    edges: kept.sort((a, b) => cmp(a.from, b.from) || cmp(a.to, b.to) || cmp(a.type, b.type) || cmp(a.label ?? '', b.label ?? '')),
    matrix: matrix?.length ? matrix : null,
    empty,
  };
}

/** An object without its undefined fields, with keys in a fixed order. */
function clean0<T extends object>(o: T): T {
  const r = o as Record<string, unknown>;
  const order = ['id', 'from', 'to', 'type', 'label', 'status', 'group', 'at', 'line'];
  const keys = [
    ...order.filter((k) => k in o),
    ...Object.keys(o)
      .filter((k) => !order.includes(k))
      .sort(),
  ];
  return Object.fromEntries(keys.filter((k) => r[k] !== undefined).map((k) => [k, r[k]])) as T;
}

/** A loose item (RULE-27): which view marks it, the item as written, and what is loose about it. */
export const loose = (
  viewKind: string,
  kind: string,
  { id, says, path, line, message }: { id: string; says: string; path: string; line?: number | null; message: string },
): Loose => ({ view: viewKind, id, says, at: path, line: line ?? 1, kind, message });

/** The module a document belongs to: `spec/modules/views/prd.md` → `views`. */
export function moduleOfPath(root: string, path: string): string | null {
  if (!path.startsWith(`${root}/modules/`)) return null;
  const rel = path.slice(root.length + 9).split('/');
  return rel.length > 1 ? rel[0] : null;
}

/** The layer of a document, the group of a node that belongs to no module. */
export function layerOf(root: string, path: string): string {
  const rel = path.slice(root.length + 1).split('/');
  if (rel[0] === 'modules') return rel[1]?.endsWith('.md') ? 'modules' : rel[1];
  if (rel[0] === 'foundations') return rel.length > 2 ? rel[1] : 'foundations';
  return rel[0].replace(/\.md$/, '');
}

export { code };
