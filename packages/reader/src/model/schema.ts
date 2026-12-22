// The tables of a product, read from what its ORM keeps in the repository (DEC-39, DEC-71): never the
// product's code run, never a database. Drizzle writes a state beside each migration: the whole schema in
// each one (0.x), or the whole in the first and only what changed in the rest (1.0), replayed here.

/** `views.data-model` of workspace.yaml (ENT-16). */
export interface SchemaSource {
  path: string;
  format?: string;
  /** The Postgres schemas whose tables are read; `[public]` by default. */
  schemas?: string[];
  /** The folder of the SQL migrations that hold each `COMMENT ON TABLE`, when it is not `path`. */
  comments?: string;
}
export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  key: boolean;
  unique: boolean;
}
export interface ForeignKey {
  columns: string[];
  /** The table it points to, as `Table.id`. */
  to: string;
}
export interface TablePolicy {
  name: string;
  for: string;
  roles: string[];
  rule: string;
}
export interface Table {
  /** Its name, with its schema before it when it is not `public`. */
  id: string;
  name: string;
  schema: string;
  columns: Column[];
  foreignKeys: ForeignKey[];
  policies: TablePolicy[];
  /** Whether the database filters its rows; null when what the ORM keeps does not say. */
  guarded: boolean | null;
  /** What its comment says it is: `ENT-nn` or `system`. */
  comment: string | null;
}
export interface Schema {
  path: string;
  format: string;
  /** Whether a file of it was found. */
  found: boolean;
  tables: Table[];
  /** What cannot be read, as a sentence. */
  problem: string | null;
}

/** The formats read today. */
export const SCHEMA_FORMATS = ['drizzle'];

type Json = Record<string, any>;
const trimmed = (p: string): string =>
  p
    .split('/')
    .filter((x) => x && x !== '.')
    .join('/');
const under = (dir: string, p: string): boolean => dir === '' || dir === '.' || p.startsWith(`${dir}/`);
const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The states Drizzle keeps under a path: the file itself, one per migration's folder, or the last of `meta/`. */
function statesOf(path: string, paths: string[]): string[] {
  if (/\.json$/i.test(path)) return paths.filter((p) => p === path);
  const inside = paths.filter((p) => under(path, p)).sort(cmp);
  const rest = (p: string) => (path === '' || path === '.' ? p : p.slice(path.length + 1));
  const perMigration = inside.filter((p) => /^[^/]+\/snapshot\.json$/.test(rest(p)));
  return perMigration.length ? perMigration : inside.filter((p) => /^meta\/\d+_snapshot\.json$/.test(rest(p))).slice(-1);
}

/** Which of the repository's `paths` a schema is read from: the ORM's states, and the SQL with the comments. */
export function schemaFiles(source: SchemaSource | null | undefined, paths: Iterable<string>): string[] {
  if (!source?.path || source.format !== 'drizzle') return [];
  const all = [...paths],
    path = trimmed(source.path),
    comments = trimmed(source.comments ?? source.path);
  return [...new Set([...statesOf(path, all), ...all.filter((p) => /\.sql$/i.test(p) && (p === comments || under(comments, p))).sort(cmp)])];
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

const idOf = (schema: string, name: string): string => (schema === 'public' ? name : `${schema}.${name}`);

/** The last comment each table was given in the SQL, in order: `ENT-nn` or `system`, whatever follows it. */
function commentsOf(sql: string[]): Map<string, string> {
  const out = new Map<string, string>();
  const table = String.raw`(?:"?(\w+)"?\s*\.\s*)?"?(\w+)"?`;
  const said = new RegExp(
    [
      String.raw`comment\s+on\s+table\s+${table}\s+is\s+(?:'((?:[^']|'')*)'|null)`,
      // A renamed table keeps its comment, and a dropped one loses it.
      String.raw`alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${table}\s+rename\s+to\s+"?(\w+)"?`,
      String.raw`drop\s+table\s+(?:if\s+exists\s+)?${table}`,
    ].join('|'),
    'gi',
  );
  for (const text of sql)
    for (const m of text.replace(/^\s*--.*$/gm, '').matchAll(said)) {
      if (m[2]) {
        const says = (m[3] ?? '').match(/^\s*(ENT-\d+|system)\b/i)?.[1];
        const id = idOf(m[1] ?? 'public', m[2]);
        if (says) out.set(id, /^system$/i.test(says) ? 'system' : says.toUpperCase());
        else out.delete(id);
      } else if (m[5]) {
        const id = idOf(m[4] ?? 'public', m[5]),
          kept = out.get(id);
        out.delete(id);
        if (kept) out.set(idOf(m[4] ?? 'public', m[6]), kept);
      } else out.delete(idOf(m[7] ?? 'public', m[8]));
    }
  return out;
}

/** The schema `views.data-model` names, from the files the caller read; null when it names none. */
export function readSchema(source: SchemaSource | null | undefined, files: Map<string, string>): Schema | null {
  if (!source?.path) return null;
  const path = trimmed(source.path),
    format = String(source.format ?? '');
  const nothing = { path, format, found: false, tables: [] };
  if (!SCHEMA_FORMATS.includes(format)) return { ...nothing, problem: `the format \`${format}\` is not read yet: ${SCHEMA_FORMATS.join(', ')}` };
  const used = schemaFiles(source, files.keys());
  const states = used.filter((p) => /\.json$/i.test(p));
  if (!states.length) return { ...nothing, problem: null };
  let rows: Json[], postgres: boolean;
  try {
    const read = states.map((p) => {
      try {
        return { path: p, data: JSON.parse(files.get(p)!) as Json };
      } catch {
        throw new Error(`${p} is not JSON`);
      }
    });
    const last = read[read.length - 1].data;
    postgres = /^postgres/.test(String(last.dialect));
    rows = last.tables ? rowsOfTables(last) : replay(read);
  } catch (e) {
    return { ...nothing, found: true, problem: (e as Error).message };
  }
  const comments = commentsOf(used.filter((p) => /\.sql$/i.test(p)).map((p) => files.get(p)!));
  const wanted = source.schemas?.length ? source.schemas : ['public'];
  const tables = rows
    .filter((r) => r.entityType === 'tables' && wanted.includes(r.schema ?? 'public'))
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
    })
    .sort((a, b) => cmp(a.id, b.id));
  return { path, format, found: true, tables, problem: null };
}
