// security: role × action; what protects each table; the security rules. From the `Roles & Permissions`
// and `Security Policy` foundations, or from the files workspace.yaml names under `views.security` (ENT-02).

import type { Prep } from '../model/prep.js';
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import { schemaOf } from '../model/tables.js';
import type { Doc, Loose, Matrix, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { at, clean, familyOf, loose, rowsOf, tableUnder, view } from './common.js';

/** Who does what: action → role → `yes` · `own unit` · `own` · `no`, and where it is written. */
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
interface TableRow {
  table: string;
  protectedBy: string;
  roles: string;
  rule: string;
  path: string;
  line: number;
}
interface ListedTable {
  table: string;
  path: string;
  line: number;
}
interface Tables {
  rows: TableRow[];
  listed: (TableRow | ListedTable)[];
  path: string;
  anchor: string | null;
  line?: number;
  doc?: Doc;
}

/** Whose a table's rows are, as written in `Security Policy` (ENT-02, owners and roles). */
interface Owner {
  text: string;
  parts: OwnerPart[];
  line: number;
  path: string;
  others: { text: string; line: number }[];
}
/** One of a table's owners: `person`, a group by its entity or `shared`, and the field that holds it. */
interface OwnerPart {
  kind: string;
  field: string;
}
/** Where a role counts, as `Roles & Permissions` writes it. */
interface Held {
  text: string;
  line: number;
  path: string;
}
/** What an action acts on, as the `Acts on` column of `Permissions` writes it. */
interface Acts {
  text: string;
  tables: string[];
  line: number;
  path: string;
}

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
  // Every column after `Action` is a role, but `Acts on`, which says what the action acts on.
  const cols = t.header
    .map((h, i) => ({ h, i }))
    .slice(1)
    .filter(({ h }) => !ACTS_ON.test(clean(h)));
  const roles = cols.map(({ h }) => roleOf(h));
  const cells: Record<string, Record<string, string>> = {},
    lines: Record<string, number> = {};
  for (const r of t.rows) {
    const action = clean(r.cells[0]);
    if (!action) continue;
    cells[action] = Object.fromEntries(cols.map(({ i }, k) => [roles[k], scopeOf(clean(r.cells[i]).toLowerCase())]));
    lines[action] = r.line;
  }
  return { roles, actions: Object.keys(cells), cells, path: doc.path, anchor: t.section?.anchor ?? null, line: t.line, lines, roleOf };
}

/** role → action → yes · own unit · own · no, from a JSON, YAML or TOML file, or what a script printed as JSON. */
function fromFile(path: string, format: string | undefined, text: string): Permissions {
  const data: RoleActions = /toml/i.test(format || path) ? toml(text) : /ya?ml/i.test(format || path) ? yaml(text) : JSON.parse(text);
  const roles = Object.keys(data).sort();
  const actions = [...new Set(roles.flatMap((r) => Object.keys(data[r] || {})))].sort();
  const cells = Object.fromEntries(
    actions.map((a) => [a, Object.fromEntries(roles.map((r) => [r, scopeOf(String(data[r]?.[a] ?? 'no').toLowerCase())]))]),
  );
  const lines: Record<string, number> = {};
  text.split('\n').forEach((l, i) => {
    const k = l.match(/^\s*["']?([^"'=:\s]+)["']?\s*[=:]/)?.[1];
    if (k && actions.includes(k) && !(k in lines)) lines[k] = i + 1;
  });
  return { roles, actions, cells, path, anchor: null, line: 1, lines, roleOf: (h: string) => clean(h) };
}

/** `[role]` sections of `action = "yes"` lines: the TOML a permissions file is written in. */
function toml(text: string): Record<string, Record<string, string>> {
  const out: Record<string, Record<string, string>> = {};
  let cur: Record<string, string> | null = null;
  for (const raw of text.split('\n')) {
    const l = raw.replace(/\s+#.*$/, '').trim();
    const sec = l.match(/^\[([^\]]+)\]$/);
    if (sec) {
      cur = out[sec[1].replace(/^["']|["']$/g, '')] = {};
      continue;
    }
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
    if (top) {
      cur = out[top[1].trim()] = {};
      continue;
    }
    const kv = raw.match(/^\s+([^:]+):\s*(.+?)\s*(#.*)?$/);
    if (kv && cur) cur[kv[1].trim()] = kv[2].replace(/^["']|["']$/g, '');
  }
  return out;
}

/** The tables and what protects each: the `Tables` table of `Security Policy`, each `CREATE POLICY … ON <table>`, or the ORM's schema. */
function tablesOf(c: Prep): Tables | null {
  const file = c.sources.workspace?.views?.security?.policies;
  if (file?.path && c.sources.files) {
    const sql = [...(c.sources.files as Map<string, string>)]
      .filter(([p]) => p === file.path || p.startsWith(`${file.path.replace(/\/$/, '')}/`))
      .sort(([a], [b]) => (a < b ? -1 : 1));
    if (sql.length) {
      const rows: TableRow[] = [],
        created: ListedTable[] = [];
      for (const [p, text] of sql)
        text.split('\n').forEach((l, i) => {
          const pol = l.match(/create\s+policy\s+"?([^"\s]+)"?\s+on\s+(?:"?[\w]+"?\.)?"?([\w]+)"?/i);
          if (pol)
            rows.push({
              table: pol[2],
              protectedBy: pol[1],
              roles: (l.match(/\bto\s+([\w, ]+?)(?:\s+using|\s+with|;|$)/i)?.[1] || '').trim(),
              rule: '',
              path: p,
              line: i + 1,
            });
          const tbl = l.match(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:"?[\w]+"?\.)?"?([\w]+)"?/i);
          if (tbl) created.push({ table: tbl[1], path: p, line: i + 1 });
        });
      return { rows, listed: created, path: file.path, anchor: null };
    }
  }
  // The ORM's schema says it too: each policy, and each table closed to everyone with none.
  const schema = schemaOf(c);
  if (schema?.tables.some((x) => x.guarded !== null)) {
    const at = { path: schema.path, line: 1 };
    const rows = schema.tables
      .filter((x) => x.guarded)
      .flatMap((x): TableRow[] =>
        x.policies.length
          ? x.policies.map((p) => ({ table: x.id, protectedBy: p.name, roles: p.roles.join(', '), rule: p.rule, ...at }))
          : [{ table: x.id, protectedBy: 'row-level security', roles: '', rule: 'no policy: closed to every role it applies to', ...at }],
      );
    return { rows, listed: schema.tables.map((x) => ({ table: x.id, ...at })), path: schema.path, anchor: null };
  }
  const doc = c.foundation('Security Policy');
  const t = doc && (tableUnder(doc, 'Tables', ['Table']) ?? doc.tables.find((x) => /^table$/i.test(clean(x.header[0]))));
  if (!t) return doc ? { rows: [], listed: [], path: doc.path, anchor: null, doc } : null;
  const rows = rowsOf(t).map(
    (r): TableRow => ({
      table: clean(r.table),
      protectedBy: clean(r['protected by'] ?? ''),
      roles: clean(r.roles ?? ''),
      rule: r.rule ?? '',
      path: doc!.path,
      line: r.line,
    }),
  );
  return { rows, listed: rows, path: doc!.path, anchor: t.section?.anchor ?? null, line: t.line, doc };
}

/** The owners a cell names, `Company (company_id) · person (created_by)`: a `·` inside the brackets parts fields, not owners. */
function ownerParts(text: string): OwnerPart[] {
  return text
    .split(/\s*·\s*(?![^()]*\))/)
    .filter(Boolean)
    .map((x) => {
      const m = x.match(/^(.*?)\s*(?:\(([^)]*)\))?$/);
      return { kind: (m?.[1] ?? x).trim(), field: (m?.[2] ?? '').trim() };
    });
}

/** Whether two rows of a table name the same owners: in any order, and a field only one of them says is no difference. */
function sameOwners(a: OwnerPart[], b: OwnerPart[]): boolean {
  const like = (x: OwnerPart, y: OwnerPart) => x.kind.toLowerCase() === y.kind.toLowerCase() && (!x.field || !y.field || x.field === y.field);
  return a.length === b.length && a.every((x) => b.some((y) => like(x, y)));
}

/**
 * The `Owner` column of `Tables` in `Security Policy`, when written: table → its owner. Null when it is not.
 * A table with several policies has a row for each: one row that says the owner is enough, and the rows
 * that say another are kept in `others`.
 */
function ownersOf(c: Prep): Map<string, Owner> | null {
  const doc = c.foundation('Security Policy');
  const t = doc && tableUnder(doc, 'Tables', ['Table', 'Owner']);
  if (!doc || !t) return null;
  const out = new Map<string, Owner>();
  const fields = (o: Owner) => o.parts.filter((x) => x.field).length;
  for (const r of rowsOf(t)) {
    const text = clean(r.owner ?? ''),
      table = clean(r.table);
    if (!table) continue;
    const o: Owner = { text, parts: ownerParts(text), line: r.line, path: doc.path, others: [] };
    const first = out.get(table);
    if (!first?.parts.length) {
      out.set(table, o);
      continue;
    }
    if (!o.parts.length) continue;
    if (!sameOwners(first.parts, o.parts)) first.others.push({ text, line: r.line });
    else if (fields(o) > fields(first)) out.set(table, { ...o, others: first.others });
  }
  return out;
}

/** The `Roles` table of `Roles & Permissions`, when written: role → where it is held. Null when it is not. */
function heldOf(c: Prep, roleOf: (h: string) => string): Map<string, Held> | null {
  const doc = c.foundation('Roles & Permissions');
  const t = doc && tableUnder(doc, 'Roles', ['Role', 'Held in']);
  if (!doc || !t) return null;
  return new Map(
    rowsOf(t)
      .filter((r) => clean(r.role))
      .map((r) => [roleOf(r.role), { text: clean(r['held in'] ?? ''), line: r.line, path: doc.path }]),
  );
}

/** A group, by its entity's ID or name: an entity people belong to (ENT-02, owners and roles). Its node is `ent-group:`, never `group:`, which a renderer uses for a folded group of nodes. */
function groupOf(c: Prep, name: string): { id: string; name: string; path: string; line: number } | null {
  const n = name.trim().toLowerCase();
  for (const e of c.entities.values())
    if (e.id.toLowerCase() === n || e.name.toLowerCase() === n) return { id: e.id, name: e.name, path: e.path, line: e.line };
  return null;
}

/** The `Acts on` column of `Permissions`, when written: action → the tables it acts on. Null when it is not. */
function actsOf(c: Prep): Map<string, Acts> | null {
  const doc = c.foundation('Roles & Permissions');
  const t = doc && (tableUnder(doc, 'Permissions') ?? doc.tables.find((x) => /^action$/i.test(clean(x.header[0]))));
  const col = t ? t.header.findIndex((h) => ACTS_ON.test(clean(h))) : -1;
  if (!doc || !t || col < 1) return null;
  const out = new Map<string, Acts>();
  for (const r of t.rows) {
    const action = clean(r.cells[0]);
    if (!action) continue;
    const text = clean(r.cells[col] ?? '');
    out.set(action, {
      text,
      tables: NONE.test(text)
        ? []
        : text
            .split(/\s*[·,]\s*/)
            .map((x) => x.replace(/`/g, '').trim())
            .filter(Boolean),
      line: r.line,
      path: doc.path,
    });
  }
  return out;
}

/** The column of `Permissions` that is no role: the tables an action acts on (ENT-02, owners and roles). */
const ACTS_ON = /^acts on$/i;
/** An action that acts on no table: a dash. */
const NONE = /^(—|-|–)$/;

/** What a cell of the matrix says: on which rows a role does an action (ENT-02, owners and roles). */
export const SCOPE = /^(yes|own unit|own|no)$/;

/** A cell's scope. `group`, the name before DEC-60, still reads as `own unit`. */
export const scopeOf = (cell: string): string => (cell === 'group' ? 'own unit' : cell);

/** The cells of one action that say none of it, each value with its roles; null when every cell does. */
export function unknownCells(roles: string[], cells: string[]): string | null {
  const by = new Map<string, string[]>();
  cells.forEach((v, i) => {
    if (!SCOPE.test(v)) (by.get(v) ?? by.set(v, []).get(v)!).push(roles[i]);
  });
  return by.size
    ? `${[...by].map(([v, rs]) => `${v ? `\`${v}\`` : 'a blank cell'} for ${rs.join(', ')}`).join('; ')}: a cell is \`yes\`, \`own unit\`, \`own\` or \`no\``
    : null;
}

/** Whether an owner or a place a role is held names no group: `person`, `shared` and `everywhere` are not groups. */
const PLAIN = /^(person|shared|everywhere)$/i;

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const perms = permissionsOf(c);
  const tables = tablesOf(c);
  const policyDoc = c.foundation('Security Policy');
  const owners = ownersOf(c);
  const held = heldOf(c, perms?.roleOf ?? clean);
  const acts = actsOf(c);
  const srcs = [perms?.path, tables?.path, policyDoc?.path].filter((x): x is string => !!x);
  if (!perms && !tables && !policyDoc)
    return {
      view: view({
        sources: [`${c.root}/foundations/`],
        empty: {
          artifact: 'Roles & Permissions · Security Policy',
          fill: 'their `Permissions` and `Tables` tables, or the files `workspace.yaml` names under `views.security`',
        },
      }),
      loose: [],
    };

  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [],
    matrix: Matrix[] = [];
  if (perms) {
    matrix.push({
      id: 'permissions',
      title: 'Who does what',
      group: 'permissions',
      rows: perms.actions,
      cols: perms.roles,
      cells: perms.actions.map((a) => perms.roles.map((r) => perms.cells[a][r] || '')),
      at: at(perms.path, perms.anchor),
      line: perms.line,
    });
    for (const r of perms.roles)
      nodes.push({ id: `role:${r}`, type: 'role', label: r, group: 'roles', at: at(perms.path, perms.anchor), line: perms.line });
    for (const a of perms.actions) {
      nodes.push({
        id: `action:${a}`,
        type: 'action',
        label: a,
        group: 'actions',
        at: at(perms.path, perms.anchor),
        line: perms.lines[a] ?? perms.line,
      });
      for (const r of perms.roles)
        if (/^(yes|own unit|own)$/.test(perms.cells[a][r]))
          edges.push({
            from: `role:${r}`,
            to: `action:${a}`,
            type: 'may',
            label: perms.cells[a][r] === 'yes' ? undefined : perms.cells[a][r],
            at: perms.path,
            line: perms.lines[a] ?? perms.line,
          });
      // A value the matrix does not know is never read as a silent `no`.
      const unknown = unknownCells(
        perms.roles,
        perms.roles.map((r) => perms.cells[a][r] ?? ''),
      );
      if (unknown)
        out.push(
          loose('security', 'unknown-cell', { id: `action:${a}`, says: a, path: perms.path, line: perms.lines[a] ?? perms.line, message: unknown }),
        );
    }
  }
  if (tables) {
    const byTable = new Map<string, TableRow[]>();
    for (const r of tables.rows) (byTable.get(r.table) ?? byTable.set(r.table, []).get(r.table)!).push(r);
    for (const l of tables.listed) if (!byTable.has(l.table)) byTable.set(l.table, []);
    const names = [...byTable.keys()].sort();
    if (names.length)
      matrix.push({
        id: 'tables',
        title: 'What protects each table',
        group: 'tables',
        rows: names,
        cols: ['Protected by', 'Roles', 'Rule', ...(owners ? ['Owner'] : [])],
        cells: names.map((n) => {
          const rs = byTable.get(n)!.filter((r) => r.protectedBy && r.protectedBy !== '—');
          return [
            rs.map((r) => r.protectedBy).join(' · '),
            [...new Set(rs.map((r) => r.roles).filter(Boolean))].join(' · '),
            rs
              .map((r) => clean(r.rule))
              .filter(Boolean)
              .join(' · '),
            ...(owners ? [owners.get(n)?.text ?? ''] : []),
          ];
        }),
        at: at(tables.path, tables.anchor),
        line: tables.line ?? 1,
      });
    for (const n of names) {
      const first = (byTable.get(n)![0] ?? tables.listed.find((l) => l.table === n))!;
      nodes.push({ id: `table:${n}`, type: 'table', label: n, group: 'tables', at: at(first.path, tables.anchor), line: first.line });
      const protectedBy = byTable.get(n)!.filter((r) => r.protectedBy && r.protectedBy !== '—');
      for (const r of protectedBy) {
        nodes.push({ id: `policy:${r.protectedBy}`, type: 'policy', label: r.protectedBy, group: 'policies', at: at(r.path, null), line: r.line });
        edges.push({ from: `policy:${r.protectedBy}`, to: `table:${n}`, type: 'protects', label: r.roles || undefined, at: r.path, line: r.line });
      }
      if (!protectedBy.length)
        out.push(
          loose('security', 'unprotected', { id: `table:${n}`, says: n, path: first.path, line: first.line, message: 'nothing protects this table' }),
        );
      // Whose its rows are, once the column is written: every table says it (ENT-02, owners and roles).
      if (!owners) continue;
      const o = owners.get(n);
      if (!o?.parts.length) {
        out.push(
          loose('security', 'unowned', {
            id: `table:${n}`,
            says: n,
            path: o?.path ?? first.path,
            line: o?.line ?? first.line,
            message: 'this table does not say whose its rows are',
          }),
        );
        continue;
      }
      for (const x of o.others)
        out.push(
          loose('security', 'owner-differs', {
            id: `table:${n}`,
            says: x.text,
            path: o.path,
            line: x.line,
            message: `another row of this table says its owner is "${o.text}"`,
          }),
        );
      // A person and a group may own a row at once; `shared` is nobody's, so it goes alone, and each is named once.
      const kinds = o.parts.map((x) => x.kind.toLowerCase());
      if (new Set(kinds).size < kinds.length || (kinds.length > 1 && kinds.includes('shared')))
        out.push(
          loose('security', 'owner-differs', {
            id: `table:${n}`,
            says: o.text,
            path: o.path,
            line: o.line,
            message: 'its owners contradict each other: each is named once, and `shared` goes alone',
          }),
        );
      for (const x of o.parts) {
        if (PLAIN.test(x.kind)) continue;
        const g = groupOf(c, x.kind);
        if (!g) {
          out.push(
            loose('security', 'unknown-group', { id: `table:${n}`, says: x.kind, path: o.path, line: o.line, message: 'its owner names no entity' }),
          );
          continue;
        }
        nodes.push({ id: `ent-group:${g.id}`, type: 'group', label: g.name, group: 'groups', at: at(g.path, null), line: g.line });
        edges.push({ from: `table:${n}`, to: `ent-group:${g.id}`, type: 'owned by', label: x.field || undefined, at: o.path, line: o.line });
      }
    }
  }
  // What each action acts on, once `Acts on` is written: every action says it, a table or a dash.
  if (acts) {
    const actions = perms?.actions.filter((a) => acts.has(a)) ?? [...acts.keys()];
    const first = acts.values().next().value;
    matrix.push({
      id: 'actions',
      title: 'What each action acts on',
      group: 'actions',
      rows: actions,
      cols: ['Acts on'],
      cells: actions.map((a) => [acts.get(a)!.text]),
      at: at(first?.path ?? '', null),
      line: first?.line ?? 1,
    });
    for (const a of actions) {
      const x = acts.get(a)!;
      if (!x.text) {
        out.push(
          loose('security', 'untargeted', {
            id: `action:${a}`,
            says: a,
            path: x.path,
            line: x.line,
            message: 'this action does not say what it acts on',
          }),
        );
        continue;
      }
      for (const t of x.tables) {
        if (!nodes.some((n) => n.id === `table:${t}`)) {
          out.push(
            loose('security', 'unknown-table', {
              id: `action:${a}`,
              says: t,
              path: x.path,
              line: x.line,
              message: 'it acts on a table `Tables` does not list',
            }),
          );
          continue;
        }
        edges.push({ from: `action:${a}`, to: `table:${t}`, type: 'acts on', at: x.path, line: x.line });
      }
    }
  }
  // Where each role counts, once `Roles` is written: every role of the matrix says it.
  if (held) {
    const roles = [...new Set([...(perms?.roles ?? []), ...held.keys()])];
    matrix.push({
      id: 'roles',
      title: 'Where each role counts',
      group: 'roles',
      rows: roles,
      cols: ['Held in'],
      cells: roles.map((r) => [held.get(r)?.text ?? '']),
      at: at(held.values().next().value?.path ?? perms?.path ?? '', null),
      line: held.values().next().value?.line ?? 1,
    });
    for (const r of roles) {
      const h = held.get(r);
      if (!h?.text) {
        out.push(
          loose('security', 'unheld', {
            id: `role:${r}`,
            says: r,
            path: h?.path ?? perms?.path ?? '',
            line: h?.line ?? perms?.line ?? 1,
            message: 'this role does not say where it is held',
          }),
        );
        continue;
      }
      if (!nodes.some((x) => x.id === `role:${r}`))
        nodes.push({ id: `role:${r}`, type: 'role', label: r, group: 'roles', at: at(h.path, null), line: h.line });
      // `outside` is who takes part in a process and is not of the business: it holds no access (DEC-58).
      if (PLAIN.test(h.text) || /^outside$/i.test(h.text)) continue;
      const g = groupOf(c, h.text);
      if (!g) {
        out.push(
          loose('security', 'unknown-group', { id: `role:${r}`, says: h.text, path: h.path, line: h.line, message: 'it is held in no entity' }),
        );
        continue;
      }
      nodes.push({ id: `ent-group:${g.id}`, type: 'group', label: g.name, group: 'groups', at: at(g.path, null), line: g.line });
      edges.push({ from: `role:${r}`, to: `ent-group:${g.id}`, type: 'held in', at: h.path, line: h.line });
    }
  }
  // A cell that reaches rows nobody is said to own: `own unit` in a role held everywhere, or `own` and `own unit`
  // on tables whose `Owner` names no person, or no group.
  if (perms)
    for (const a of perms.actions) {
      const on = (acts?.get(a)?.tables ?? [])
        .map((t) => ({ t, o: owners?.get(t) }))
        .filter((x): x is { t: string; o: Owner } => !!x.o?.parts.length && !x.o.parts.every((p) => /^shared$/i.test(p.kind)));
      // The tables where the scope says nothing: one is enough for rows nobody is said to own (DEC-76).
      const off = {
        own: on.filter(({ o }) => !o.parts.some((x) => /^person$/i.test(x.kind))).map(({ t }) => t),
        'own unit': on.filter(({ o }) => !o.parts.some((x) => !PLAIN.test(x.kind))).map(({ t }) => t),
      };
      const why = new Map<string, string[]>();
      for (const r of perms.roles) {
        const v = perms.cells[a][r];
        if (v !== 'own' && v !== 'own unit') continue;
        const message =
          v === 'own unit' && /^everywhere$/i.test(held?.get(r)?.text ?? '')
            ? '`own unit`, in a role held everywhere and in no group'
            : off[v].length
              ? `\`${v}\`, and ${off[v].length === on.length ? 'no table it acts on' : off[v].join(', ')} ${off[v].length === on.length || off[v].length === 1 ? (off[v].length === on.length ? 'says' : 'does not say') : 'do not say'} which ${v === 'own' ? 'person' : 'group'} owns its rows`
              : null;
        if (message) (why.get(message) ?? why.set(message, []).get(message)!).push(r);
      }
      for (const [message, rs] of why)
        out.push(
          loose('security', 'unscoped', {
            id: `action:${a}`,
            says: a,
            path: perms.path,
            line: perms.lines[a] ?? perms.line,
            message: `${rs.join(', ')}: ${message}`,
          }),
        );
    }
  // The rules: one `SEC-nn` heading each, and what it cites.
  if (policyDoc)
    for (const h of policyDoc.headings) {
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
