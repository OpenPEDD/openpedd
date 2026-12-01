// security: role × action; what protects each table; the security rules. From the `Roles & Permissions`
// and `Security Policy` foundations, or from the files workspace.yaml names under `views.security` (ENT-02).
import { at, clean, familyOf, loose, rowsOf, tableUnder, view } from './common.js';
import { prep } from './prep.js';
import type { Doc, Loose, View, ViewEdge, ViewNode, ViewSources , Matrix } from './common.js';
import type { Prep } from './prep.js';
import type { Spec } from '../spec.js';

/** Who does what: action → role → `yes` · `own` · `no`, and where it is written. */
export interface Permissions {
  roles: string[];
  actions: string[];
  cells: Record<string, Record<string, string>>;
  path: string;
  anchor: string | null;
  line: number;
  lines: Record<string, number>;
  roleOf: (h: string) => string;
}

/** A table and what protects it. */
interface TableRow { table: string; protectedBy: string; roles: string; rule: string; path: string; line: number }
interface ListedTable { table: string; path: string; line: number }
interface Tables { rows: TableRow[]; listed: (TableRow | ListedTable)[]; path: string; anchor: string | null; line?: number; doc?: Doc }

/** What a permissions file parses to: role → action → value. */
type RoleActions = Record<string, Record<string, unknown>>;

/**
 * A column written short, as the document's own legend says it: `**Ops** Operations partner · **Fin** …`,
 * a bold abbreviation and the role it stands for, up to the next `·` or the end of the sentence.
 */
export function abbreviationsOf(text: string | null | undefined): Record<string, string> {
  const flat = String(text || '').replace(/\s+/g, ' ');
  const out: Record<string, string> = {};
  for (const m of flat.matchAll(/\*\*([A-Za-z][\w-]{0,7})\*\*\s+([^·*.]+?)\s*(?=·|\.(?:\s|$)|$)/g)) out[m[1]] = m[2].trim();
  return out;
}

/** The permissions of `Roles & Permissions`: { roles, actions, cells: action → role → value, at, lines, roleOf }. */
export function permissionsOf(c: Prep): Permissions | null {
  const file = c.sources.workspace?.views?.security?.permissions;
  const files = c.sources.files as Map<string, string> | undefined;
  if (file?.path && files?.has(file.path)) return fromFile(file.path, file.format, files.get(file.path)!);
  const doc = c.foundation('Roles & Permissions');
  if (!doc) return null;
  const t = tableUnder(doc, 'Permissions') ?? doc.tables.find((x) => /^action$/i.test(clean(x.header[0])));
  if (!t) return null;
  // A short column is the role its legend names, so the views and the Glossary call it by its name.
  const short = abbreviationsOf(doc.text);
  const roleOf = (h: string) => short[clean(h)] ?? clean(h);
  const roles = t.header.slice(1).map(roleOf);
  const cells: Record<string, Record<string, string>> = {}, lines: Record<string, number> = {};
  for (const r of t.rows) {
    const action = clean(r.cells[0]);
    if (!action) continue;
    cells[action] = Object.fromEntries(roles.map((role, i) => [role, clean(r.cells[i + 1]).toLowerCase()]));
    lines[action] = r.line;
  }
  return { roles, actions: Object.keys(cells), cells, path: doc.path, anchor: t.section?.anchor ?? null, line: t.line, lines, roleOf };
}

/** role → action → yes · own · no, from a JSON, YAML or TOML file, or what a script printed as JSON. */
function fromFile(path: string, format: string | undefined, text: string): Permissions {
  const data: RoleActions = /toml/i.test(format || path) ? toml(text) : /ya?ml/i.test(format || path) ? yaml(text) : JSON.parse(text);
  const roles = Object.keys(data).sort();
  const actions = [...new Set(roles.flatMap((r) => Object.keys(data[r] || {})))].sort();
  const cells = Object.fromEntries(actions.map((a) => [a, Object.fromEntries(roles.map((r) => [r, String(data[r]?.[a] ?? 'no').toLowerCase()]))]));
  const lines: Record<string, number> = {};
  text.split('\n').forEach((l, i) => { const k = l.match(/^\s*["']?([^"'=:\s]+)["']?\s*[=:]/)?.[1]; if (k && actions.includes(k) && !(k in lines)) lines[k] = i + 1; });
  return { roles, actions, cells, path, anchor: null, line: 1, lines, roleOf: (h: string) => clean(h) };
}

/** `[role]` sections of `action = "yes"` lines: the TOML a permissions file is written in. */
function toml(text: string): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  let cur: Record<string, string> | null = null;
  for (const raw of text.split('\n')) {
    const l = raw.replace(/\s+#.*$/, '').trim();
    const sec = l.match(/^\[([^\]]+)\]$/);
    if (sec) { cur = out[sec[1].replace(/^["']|["']$/g, '')] = {}; continue; }
    const kv = l.match(/^["']?([^"'=]+?)["']?\s*=\s*["']?([^"']*)["']?$/);
    if (kv && cur) cur[kv[1].trim()] = kv[2].trim();
  }
  return out;
}

/** Two levels of `key: value`, the YAML a permissions file is written in. */
function yaml(text: string): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  let cur: Record<string, string> | null = null;
  for (const raw of text.split('\n')) {
    if (!raw.trim() || raw.trim().startsWith('#')) continue;
    const top = raw.match(/^([^\s:][^:]*):\s*$/);
    if (top) { cur = out[top[1].trim()] = {}; continue; }
    const kv = raw.match(/^\s+([^:]+):\s*(.+?)\s*(#.*)?$/);
    if (kv && cur) cur[kv[1].trim()] = kv[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

/** The tables and what protects each: the `Tables` table of `Security Policy`, or each `CREATE POLICY … ON <table>`. */
function tablesOf(c: Prep): Tables | null {
  const file = c.sources.workspace?.views?.security?.policies;
  if (file?.path && c.sources.files) {
    const sql = [...(c.sources.files as Map<string, string>)].filter(([p]) => p === file.path || p.startsWith(`${file.path.replace(/\/$/, '')}/`)).sort(([a], [b]) => (a < b ? -1 : 1));
    if (sql.length) {
      const rows: TableRow[] = [], created: ListedTable[] = [];
      for (const [p, text] of sql) text.split('\n').forEach((l, i) => {
        const pol = l.match(/create\s+policy\s+"?([^"\s]+)"?\s+on\s+(?:"?[\w]+"?\.)?"?([\w]+)"?/i);
        if (pol) rows.push({ table: pol[2], protectedBy: pol[1], roles: (l.match(/\bto\s+([\w, ]+?)(?:\s+using|\s+with|;|$)/i)?.[1] || '').trim(), rule: '', path: p, line: i + 1 });
        const tbl = l.match(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?[\w]+"?\.)?"?([\w]+)"?/i);
        if (tbl) created.push({ table: tbl[1], path: p, line: i + 1 });
      });
      return { rows, listed: created, path: file.path, anchor: null };
    }
  }
  const doc = c.foundation('Security Policy');
  const t = doc && (tableUnder(doc, 'Tables', ['Table']) ?? doc.tables.find((x) => /^table$/i.test(clean(x.header[0]))));
  if (!t) return doc ? { rows: [], listed: [], path: doc.path, anchor: null, doc } : null;
  const rows = rowsOf(t).map((r): TableRow => ({ table: clean(r.table), protectedBy: clean(r['protected by'] ?? ''), roles: clean(r.roles ?? ''), rule: r.rule ?? '', path: doc!.path, line: r.line }));
  return { rows, listed: rows, path: doc!.path, anchor: t.section?.anchor ?? null, line: t.line, doc };
}

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const perms = permissionsOf(c);
  const tables = tablesOf(c);
  const policyDoc = c.foundation('Security Policy');
  const srcs = [perms?.path, tables?.path, policyDoc?.path].filter((x): x is string => !!x);
  if (!perms && !tables && !policyDoc) return { view: view({ sources: [`${c.root}/foundations/`], empty: { artifact: 'Roles & Permissions · Security Policy', fill: 'their `Permissions` and `Tables` tables, or the files `workspace.yaml` names under `views.security`' } }), loose: [] };

  const nodes: ViewNode[] = [], edges: ViewEdge[] = [], out: Loose[] = [], matrix: Matrix[] = [];
  if (perms) {
    matrix.push({ id: 'permissions', title: 'Who does what', group: 'permissions', rows: perms.actions, cols: perms.roles, cells: perms.actions.map((a) => perms.roles.map((r) => perms.cells[a][r] || '')), at: at(perms.path, perms.anchor), line: perms.line });
    for (const r of perms.roles) nodes.push({ id: `role:${r}`, type: 'role', label: r, group: 'roles', at: at(perms.path, perms.anchor), line: perms.line });
    for (const a of perms.actions) {
      nodes.push({ id: `action:${a}`, type: 'action', label: a, group: 'actions', at: at(perms.path, perms.anchor), line: perms.lines[a] ?? perms.line });
      for (const r of perms.roles) if (/^(yes|own)$/.test(perms.cells[a][r])) edges.push({ from: `role:${r}`, to: `action:${a}`, type: 'may', label: perms.cells[a][r] === 'own' ? 'own' : undefined, at: perms.path, line: perms.lines[a] ?? perms.line });
    }
  }
  if (tables) {
    const byTable = new Map<string, TableRow[]>();
    for (const r of tables.rows) (byTable.get(r.table) ?? byTable.set(r.table, []).get(r.table)!).push(r);
    for (const l of tables.listed) if (!byTable.has(l.table)) byTable.set(l.table, []);
    const names = [...byTable.keys()].sort();
    if (names.length) matrix.push({ id: 'tables', title: 'What protects each table', group: 'tables', rows: names, cols: ['Protected by', 'Roles', 'Rule'], cells: names.map((n) => { const rs = byTable.get(n)!.filter((r) => r.protectedBy && r.protectedBy !== '—'); return [rs.map((r) => r.protectedBy).join(' · '), [...new Set(rs.map((r) => r.roles).filter(Boolean))].join(' · '), rs.map((r) => clean(r.rule)).filter(Boolean).join(' · ')]; }), at: at(tables.path, tables.anchor), line: tables.line ?? 1 });
    for (const n of names) {
      const first = (byTable.get(n)![0] ?? tables.listed.find((l) => l.table === n))!;
      nodes.push({ id: `table:${n}`, type: 'table', label: n, group: 'tables', at: at(first.path, tables.anchor), line: first.line });
      const protectedBy = byTable.get(n)!.filter((r) => r.protectedBy && r.protectedBy !== '—');
      for (const r of protectedBy) {
        nodes.push({ id: `policy:${r.protectedBy}`, type: 'policy', label: r.protectedBy, group: 'policies', at: at(r.path, null), line: r.line });
        edges.push({ from: `policy:${r.protectedBy}`, to: `table:${n}`, type: 'protects', label: r.roles || undefined, at: r.path, line: r.line });
      }
      if (!protectedBy.length) out.push(loose('security', 'unprotected', { id: `table:${n}`, says: n, path: first.path, line: first.line, message: 'nothing protects this table' }));
    }
  }
  // The rules: one `SEC-nn` heading each, and what it cites.
  if (policyDoc) for (const h of policyDoc.headings) {
    const m = h.text.replace(/`/g, '').match(/^(SEC-\d+)\s+·\s+(.*)$/);
    if (!m) continue;
    nodes.push({ id: m[1], type: 'sec', label: m[2], group: 'rules', at: at(policyDoc.path, h.anchor), line: h.line });
    const next = policyDoc.headings.find((x) => x.line > h.line && x.level <= h.level)?.line ?? Infinity;
    for (const x of c.ids.cited.filter((y) => y.path === policyDoc.path && y.line > h.line && y.line < next && y.id !== m[1])) {
      const def = c.ids.defined.get(x.id);
      if (!def) continue;
      nodes.push({ id: x.id, type: familyOf(x.id), label: def.label, group: 'cited', at: at(def.path, def.anchor), line: def.line });
      edges.push({ from: m[1], to: x.id, type: 'cites', at: policyDoc.path, line: x.line });
    }
  }
  return { view: view({ sources: srcs, nodes, edges, matrix }), loose: out };
}

