// Drizzle's tables, from the state it writes beside each migration (DEC-71): the whole schema in each one
// (0.x), or the whole in the first and only what changed in the rest (1.0), replayed here.
import type { SchemaSource, Table } from './schema.js';
import type { Json } from './schema-files.js';
import { cmp, idOf, jsonOf, sqlUnder, trimmed, under } from './schema-files.js';
import { sqlSays } from './schema-sql.js';

/** The states Drizzle keeps under a path: the file itself, one per migration's folder, or the last of `meta/`. */
function statesOf(path: string, paths: string[]): string[] {
  if (/\.json$/i.test(path)) return paths.filter((p) => p === path);
  const inside = paths.filter((p) => under(path, p)).sort(cmp);
  const rest = (p: string) => (path === '' || path === '.' ? p : p.slice(path.length + 1));
  const perMigration = inside.filter((p) => /^[^/]+\/snapshot\.json$/.test(rest(p)));
  return perMigration.length ? perMigration : inside.filter((p) => /^meta\/\d+_snapshot\.json$/.test(rest(p))).slice(-1);
}

/** The states, and the SQL with the comments: of the same folder, or of `comments`. */
export function drizzleFiles(source: SchemaSource, all: string[]): string[] {
  const path = trimmed(source.path);
  return [...statesOf(path, all), ...sqlUnder(trimmed(source.comments ?? source.path), all)];
}

/** What each kind of row is told apart by, as Drizzle keys its deltas. */
const KEY: Record<string, string[]> = {
  schemas: ['name'],
  tables: ['schema', 'name'],
  enums: ['schema', 'name'],
  roles: ['name'],
  indexes: ['schema', 'name'],
  columns: ['schema', 'table', 'name'],
  fks: ['schema', 'table', 'name'],
  pks: ['schema', 'table', 'name'],
  uniques: ['schema', 'table', 'name'],
  policies: ['schema', 'table', 'name'],
};
const keyOf = (row: Json): string => `${row.entityType}\0${JSON.stringify(KEY[row.entityType].map((f) => row[f]))}`;

/** A row renamed or moved: every row that names it follows, as Drizzle leaves them out of the delta. */
function follow(rows: Json[], type: string, from: Json, to: Json): void {
  const swap = (list: unknown, a: string, b: string) => (Array.isArray(list) ? list.map((x) => (x === a ? b : x)) : list);
  for (const r of rows) {
    if (type === 'schemas') {
      for (const f of ['schema', 'schemaTo', 'typeSchema']) if (r[f] === from.name) r[f] = to.name;
    } else if (type === 'tables') {
      if (r.schema === from.schema && r.table === from.name) Object.assign(r, { schema: to.schema, table: to.name });
      if (r.schemaTo === from.schema && r.tableTo === from.name) Object.assign(r, { schemaTo: to.schema, tableTo: to.name });
    } else if (type === 'columns') {
      if (r.entityType !== 'columns' && r.schema === from.schema && r.table === from.table) {
        r.columns =
          r.entityType === 'indexes'
            ? (r.columns as Json[]).map((c) => (!c.isExpression && c.value === from.name ? { ...c, value: to.name } : c))
            : swap(r.columns, from.name, to.name);
      }
      if (r.schemaTo === from.schema && r.tableTo === from.table) r.columnsTo = swap(r.columnsTo, from.name, to.name);
    } else if (type === 'enums') {
      if (r.typeSchema === from.schema && r.type === from.name) Object.assign(r, { typeSchema: to.schema, type: to.name });
    } else if (type === 'roles' && r.entityType === 'policies') r.roles = swap(r.roles, from.name, to.name);
  }
}

/** The rows of the whole schema, from one state per migration: the last whole one, and what changed after it. */
function replay(states: { path: string; data: Json }[]): Json[] {
  let rows: Json[] = [];
  const seen = new Set<string>();
  for (const { path, data } of states) {
    if (Array.isArray(data.ddl)) rows = data.ddl.filter((r: Json) => KEY[r.entityType]).map((r: Json) => ({ ...r }));
    else if (Array.isArray(data.deltas)) {
      const missing = ((data.prevIds as string[]) ?? []).find((id) => !seen.has(id));
      if (missing) throw new Error(`${path} follows a migration that is not in the folder`);
      for (const d of data.deltas as Json[]) {
        const type = d.op === 'create' ? d.row?.entityType : String(d.key).split('\0')[0];
        if (!KEY[type]) continue;
        if (d.op === 'create') {
          rows = rows.filter((r) => keyOf(r) !== keyOf(d.row));
          rows.push({ ...d.row });
          continue;
        }
        // Two branches may drop the same row: Drizzle leaves the second without effect, and so does this.
        const row = rows.find((r) => keyOf(r) === d.key);
        if (!row) continue;
        if (d.op === 'drop') rows = rows.filter((r) => r !== row);
        else {
          const before = { ...row };
          Object.assign(row, d.set);
          if (keyOf(before) !== keyOf(row)) follow(rows, type, before, row);
        }
      }
    } else throw new Error(`${path} is not a state this reader knows`);
    if (data.id) seen.add(data.id);
  }
  return rows;
}

/** A state of Drizzle 0.x, the whole schema by table, as the rows of 1.0. */
function rowsOfTables(data: Json): Json[] {
  const rows: Json[] = [];
  const list = (o: unknown): Json[] => Object.values((o ?? {}) as Record<string, Json>);
  for (const t of list(data.tables)) {
    const schema = t.schema || 'public',
      at = { schema, table: t.name };
    const policies = list(t.policies);
    // 0.x turns the protection on with the first policy and leaves the flag as it was.
    rows.push({ entityType: 'tables', schema, name: t.name, isRlsEnabled: Boolean(t.isRLSEnabled || policies.length) });
    for (const c of list(t.columns)) {
      rows.push({ entityType: 'columns', ...at, name: c.name, type: c.type, notNull: c.notNull });
      if (c.primaryKey) rows.push({ entityType: 'pks', ...at, name: `${t.name}_pkey`, columns: [c.name] });
    }
    for (const k of list(t.compositePrimaryKeys)) rows.push({ entityType: 'pks', ...at, name: k.name, columns: k.columns });
    for (const u of list(t.uniqueConstraints)) rows.push({ entityType: 'uniques', ...at, name: u.name, columns: u.columns });
    for (const f of list(t.foreignKeys))
      rows.push({
        entityType: 'fks',
        ...at,
        name: f.name,
        columns: f.columnsFrom,
        schemaTo: f.schemaTo || 'public',
        tableTo: f.tableTo,
        columnsTo: f.columnsTo,
      });
    for (const p of policies)
      rows.push({ entityType: 'policies', ...at, name: p.name, for: p.for, roles: p.to ?? [], using: p.using, withCheck: p.withCheck });
  }
  return rows;
}

/** The tables of the states among `used`; null when there is none. */
export function readDrizzle(used: string[], files: Map<string, string>): Table[] | null {
  const states = used.filter((p) => /\.json$/i.test(p));
  if (!states.length) return null;
  const read = states.map((p) => ({ path: p, data: jsonOf(p, files) }));
  const last = read[read.length - 1].data;
  const postgres = /^postgres/.test(String(last.dialect));
  const rows = last.tables ? rowsOfTables(last) : replay(read);
  const { comments } = sqlSays(used.filter((p) => /\.sql$/i.test(p)).map((p) => files.get(p)!));
  return rows
    .filter((r) => r.entityType === 'tables')
    .map((t): Table => {
      const schema = t.schema ?? 'public';
      const of = (type: string) => rows.filter((r) => r.entityType === type && (r.schema ?? 'public') === schema && r.table === t.name);
      const pk = of('pks').flatMap((k) => k.columns as string[]);
      const alone = [...of('uniques'), ...of('pks')].filter((u) => u.columns.length === 1).map((u) => u.columns[0]);
      return {
        id: idOf(schema, t.name),
        name: t.name,
        schema,
        columns: of('columns').map((c) => ({
          name: c.name,
          type: `${c.type}${'[]'.repeat(c.dimensions ?? 0)}`,
          nullable: !c.notNull && !pk.includes(c.name),
          key: pk.includes(c.name),
          unique: alone.includes(c.name),
        })),
        foreignKeys: of('fks').map((f) => ({ columns: f.columns, to: idOf(f.schemaTo ?? 'public', f.tableTo) })),
        policies: of('policies').map((p) => ({
          name: p.name,
          for: String(p.for ?? 'ALL').toUpperCase(),
          roles: p.roles ?? [],
          rule: [p.using && `using ${p.using}`, p.withCheck && `check ${p.withCheck}`].filter(Boolean).join(' · '),
        })),
        guarded: postgres ? Boolean(t.isRlsEnabled) : null,
        comment: comments.get(idOf(schema, t.name)) ?? null,
      };
    });
}
