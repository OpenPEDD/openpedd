// Prisma's tables (DEC-72). From 8.0 it writes them, resolved, in the `contract.json` it commits; before, they are
// only in `schema.prisma`, one file or a folder of them, read here as Prisma turns it into tables. That one keeps
// no protection: it is read from the SQL of its migrations, and a table they never make is not said to have none.
import type { Column, ForeignKey, SchemaSource, Table } from './schema.js';
import type { Json } from './schema-files.js';
import { cmp, idOf, jsonOf, sqlUnder, trimmed, under } from './schema-files.js';
import { isSaid, sqlSays } from './schema-sql.js';

const isJson = (p: string): boolean => /\.json$/i.test(p);
const isPrisma = (p: string): boolean => /\.prisma$/i.test(p);
const CONTRACT = 'contract.json';
const inside = (dir: string, name: string): string => (dir ? `${dir}/${name}` : name);
const dirOf = (path: string): string => path.split('/').slice(0, -1).join('/');
/** Where the migrations are when nothing says it: beside the schema. */
const migrationsOf = (path: string): string => inside(isPrisma(path) ? dirOf(path) : path, 'migrations');
/** What a contract may be made from, beside it: Prisma 8's own source, or the schema of Prisma 7. It holds each model's `///`. */
const sourcesOf = (contract: string): string[] => ['contract.prisma', 'schema.prisma'].map((n) => inside(dirOf(contract), n));

export function prismaFolders(source: SchemaSource): string[] {
  const path = trimmed(source.path);
  const said = source.comments ? [trimmed(source.comments)] : isJson(path) ? sourcesOf(path) : [migrationsOf(path)];
  return [path, ...said.filter((p) => !under(path, p))];
}

export function prismaFiles(source: SchemaSource, all: string[]): string[] {
  const path = trimmed(source.path),
    comments = source.comments ? trimmed(source.comments) : null;
  const contract = isJson(path) ? path : inside(path, CONTRACT);
  const at = (p: string) => all.filter((x) => isPrisma(x) && (x === p || under(p, x))).sort(cmp);
  if (all.includes(contract))
    return [contract, ...(comments ? [comments] : sourcesOf(contract)).flatMap(at), ...(comments ? sqlUnder(comments, all) : [])];
  return isJson(path) ? [] : [...at(path), ...sqlUnder(comments ?? migrationsOf(path), all)];
}

/** The tables of the contract or the `.prisma` files among `used`; null when there is none. */
export function readPrisma(used: string[], files: Map<string, string>): Table[] | null {
  const contract = used.find(isJson);
  const sources = used.filter(isPrisma);
  if (!contract && !sources.length) return null;
  const says = sqlSays(used.filter((p) => /\.sql$/i.test(p)).map((p) => files.get(p)!));
  const parsed = parse(sources.map((p) => files.get(p)!));
  if (contract) {
    const said = new Map(parsed.models.map((m) => [idOf(m.schema, m.table), m.says]));
    return tablesOfContract(contract, jsonOf(contract, files)).map((t) => ({ ...t, comment: said.get(t.id) ?? says.comments.get(t.id) ?? null }));
  }
  if (sources.some((p) => /^\s*\/\/\s*use\s+prisma-8\b/.test(files.get(p)!)))
    throw new Error(`${sources[0]} is written for Prisma 8: name the \`${CONTRACT}\` that \`prisma contract emit\` writes`);
  if (parsed.provider === 'mongodb') throw new Error('MongoDB keeps no tables to compare');
  const postgres = /^(postgres|cockroach)/.test(parsed.provider);
  return tablesOfModels(parsed, postgres).map((t) => ({
    ...t,
    guarded: postgres ? (says.guarded.get(t.id) ?? null) : null,
    policies: says.policies.get(t.id) ?? [],
    comment: t.comment ?? says.comments.get(t.id) ?? null,
  }));
}

// ─── Prisma 8: the contract ───

function tablesOfContract(path: string, data: Json): Table[] {
  if (data.targetFamily === 'mongo') throw new Error('MongoDB keeps no tables to compare');
  if (data.targetFamily !== 'sql' || !data.storage?.namespaces) throw new Error(`${path} is not a contract this reader knows`);
  // What no namespace holds is in the connection's own schema.
  const schemaOf = (ns: unknown): string => (!ns || String(ns).startsWith('unbound') || ns === '__unbound__' ? 'public' : String(ns));
  return Object.entries(data.storage.namespaces as Record<string, Json>).flatMap(([ns, { entries }]) => {
    const schema = schemaOf(ns);
    const list = (kind: string): Json[] => Object.values((entries?.[kind] ?? {}) as Record<string, Json>);
    return Object.entries((entries?.table ?? {}) as Record<string, Json>).map(([name, t]): Table => {
      const key: string[] = t.primaryKey?.columns ?? [];
      const alone = [key, ...((t.uniques ?? []) as Json[]).map((u) => u.columns), ...uniqueIndexes(t)].filter((u) => u.length === 1).flat();
      return {
        id: idOf(schema, name),
        name,
        schema,
        columns: Object.entries(t.columns as Record<string, Json>).map(([column, c]) => ({
          name: column,
          type: `${String(c.dataType ?? c.codecId).replace(/^\w+\/|@\d+$/g, '')}${sizeOf(c.typeParams)}${c.many ? '[]' : ''}`,
          nullable: Boolean(c.nullable),
          key: key.includes(column),
          unique: alone.includes(column),
        })),
        foreignKeys: ((t.foreignKeys ?? []) as Json[]).map((f) => ({
          columns: f.source.columns,
          to: idOf(schemaOf(f.target.namespaceId), f.target.tableName),
        })),
        policies: list('policy')
          .filter((p) => p.tableName === name)
          .map((p) => ({
            name: p.prefix ?? p.name,
            for: String(p.operation ?? 'ALL').toUpperCase(),
            roles: p.roles ?? [],
            rule: [p.using && `using ${p.using}`, p.withCheck && `check ${p.withCheck}`].filter(Boolean).join(' · '),
          })),
        guarded: data.target === 'postgres' ? list('rls').some((r) => r.tableName === name) : null,
        comment: null,
      };
    });
  });
}
/** `(10,2)`, from a type's own numbers. */
const sizeOf = (params: Json | undefined): string => {
  const said = Object.values(params ?? {}).filter((x) => typeof x === 'number');
  return said.length ? `(${said.join(',')})` : '';
};
const uniqueIndexes = (t: Json): string[][] =>
  ((t.indexes ?? []) as Json[]).filter((i) => i.unique && !i.where && Array.isArray(i.columns)).map((i) => i.columns);

// ─── Prisma 7 and before: the schema's own language ───

interface Field {
  name: string;
  type: string;
  list: boolean;
  optional: boolean;
  attributes: Attributes;
}
interface Model {
  name: string;
  table: string;
  schema: string;
  /** What a `///` above it says it is. */
  says: string | null;
  fields: Field[];
  attributes: Attributes;
}
interface Parsed {
  provider: string;
  models: Model[];
  /** Everything a field may be a relation to: a model, or a view. */
  related: Set<string>;
  /** Each enum, with its name in the database. */
  enums: Map<string, string>;
  text: (args: string | undefined, key?: string) => string | null;
}
/** Each attribute's name with its `@`, and what its brackets hold. */
type Attributes = { name: string; args: string }[];

/**
 * The schema as lines, one per statement: comments out, each string a number between quotes, so no bracket, `@`
 * or `//` inside one is taken for the language's. A `///` that has its line to itself is kept.
 */
function linesOf(text: string, strings: string[]): string[] {
  const out: string[] = [];
  let line = '',
    depth = 0;
  const end = () => {
    if (line.trim()) out.push(line.trim());
    line = '';
  };
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' || c === '`') {
      let said = '';
      for (i++; i < text.length && text[i] !== c; i++) said += text[i] === '\\' ? text[++i] : text[i];
      line += `"${strings.push(said) - 1}"`;
    } else if (c === '/' && text[i + 1] === '/') {
      const stop = text.indexOf('\n', i);
      const said = text.slice(i, stop < 0 ? text.length : stop).trim();
      if (said.startsWith('///') && !line.trim()) out.push(said);
      i = (stop < 0 ? text.length : stop) - 1;
    } else if (c === '/' && text[i + 1] === '*') {
      const stop = text.indexOf('*/', i + 2);
      i = stop < 0 ? text.length : stop + 1;
    } else if (c === '\n') {
      if (depth) line += ' ';
      else end();
    } else if (c === '{' || c === '}') {
      if (c === '{') line += c;
      end();
      if (c === '}') out.push(c);
      depth = 0;
    } else {
      if (c === '(' || c === '[') depth++;
      else if (c === ')' || c === ']') depth--;
      line += c;
    }
  }
  end();
  return out;
}

function attributesOf(text: string): Attributes {
  const out: Attributes = [];
  const name = /@@?[\w.]+/g;
  for (let m = name.exec(text); m; m = name.exec(text)) {
    let i = name.lastIndex;
    while (text[i] === ' ') i++;
    let args = '';
    if (text[i] === '(') {
      const from = i + 1;
      let depth = 0;
      do depth += text[i] === '(' ? 1 : text[i] === ')' ? -1 : 0;
      while (++i < text.length && depth);
      args = text.slice(from, i - 1);
      name.lastIndex = i;
    }
    out.push({ name: m[0], args });
  }
  return out;
}
const args = (a: Attributes, name: string): string | undefined => a.find((x) => x.name === name)?.args;

/** The fields a list names, `[a, b(sort: Desc)]`: the first one, or the one after `key:`. */
function listOf(text: string | undefined, key = ''): string[] {
  const from = text?.indexOf(key ? `${key}:` : '[') ?? -1;
  if (!text || from < 0) return [];
  const open = text.indexOf('[', from),
    close = text.indexOf(']', open);
  return text
    .slice(open + 1, close)
    .replace(/\([^()]*\)/g, '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
}

function parse(texts: string[]): Parsed {
  const strings: string[] = [];
  /** A string an attribute holds: the one after `key:`, or the one with no name before it. */
  const text = (held: string | undefined, key = 'name'): string | null => {
    const m = held?.match(/(?:^|,)\s*(?:(\w+)\s*:\s*)?"(\d+)"/g)?.map((x) => x.match(/(?:(\w+)\s*:\s*)?"(\d+)"/)!);
    const it = m?.find((x) => (x[1] ?? 'name') === key);
    return it ? strings[Number(it[2])] : null;
  };
  const out: Parsed = { provider: '', models: [], related: new Set(), enums: new Map(), text };
  for (const source of texts) {
    const open: { kind: string; name: string }[] = [];
    let model: Model | null = null,
      docs: string[] = [];
    for (const line of linesOf(source, strings)) {
      if (line.startsWith('///')) {
        docs.push(line.slice(3));
        continue;
      }
      const block = open[open.length - 1];
      if (line.endsWith('{')) {
        const [kind, name = ''] = line.slice(0, -1).trim().split(/\s+/);
        open.push({ kind, name });
        if (kind === 'model' || kind === 'view') out.related.add(name);
        if (kind === 'enum') out.enums.set(name, name);
        if (kind === 'model') {
          const ns = block?.kind === 'namespace' ? block.name : 'public';
          model = { name, table: name, schema: ns, says: docs.map(isSaid).find(Boolean) ?? null, fields: [], attributes: [] };
          out.models.push(model);
        }
      } else if (line === '}') {
        if (open.pop()?.kind === 'model') model = null;
      } else if (block?.kind === 'datasource') {
        const said = line.match(/^provider\s*=\s*"(\d+)"/);
        if (said) out.provider = strings[Number(said[1])];
      } else if (block?.kind === 'enum' && line.startsWith('@@')) {
        out.enums.set(block.name, text(args(attributesOf(line), '@@map')) ?? out.enums.get(block.name)!);
      } else if (model && block?.kind === 'model') {
        if (line.startsWith('@@')) {
          const said = attributesOf(line);
          model.attributes.push(...said);
          model.table = text(args(said, '@@map')) ?? model.table;
          model.schema = text(args(said, '@@schema')) ?? model.schema;
        } else {
          const f = line.match(/^(\w+)\s+(Unsupported\s*\(\s*"\d+"\s*\)|[\w.:]+)\s*(\[\])?\s*(\?)?(.*)$/);
          if (f) model.fields.push({ name: f[1], type: f[2], list: !!f[3], optional: !!f[4], attributes: attributesOf(f[5]) });
        }
      }
      docs = [];
    }
  }
  return out;
}

/** What Prisma makes each of its types in Postgres when the field names no other. */
const POSTGRES: Record<string, string> = {
  String: 'text',
  Boolean: 'boolean',
  Int: 'integer',
  BigInt: 'bigint',
  Float: 'double precision',
  Decimal: 'decimal(65,30)',
  DateTime: 'timestamp(3)',
  Json: 'jsonb',
  Bytes: 'bytea',
};

function tablesOfModels({ models, related, enums, text }: Parsed, postgres: boolean): Table[] {
  const byName = new Map(models.map((m) => [m.name, m]));
  const idOfModel = (m: Model) => idOf(m.schema, m.table);
  const columnOf = (m: Model, field: string): string => {
    const f = m.fields.find((x) => x.name === field);
    return (f && text(args(f.attributes, '@map'))) ?? field;
  };
  const typeOf = (f: Field): string => {
    const own = f.attributes.find((a) => a.name.startsWith('@db.'));
    const unsupported = f.type.match(/^Unsupported\s*\(\s*("\d+")/);
    const type = unsupported
      ? text(unsupported[1])!
      : own
        ? `${own.name.slice(4).toLowerCase()}${own.args ? `(${own.args.replace(/\s+/g, '')})` : ''}`
        : (enums.get(f.type) ?? (postgres && POSTGRES[f.type]) ?? f.type.toLowerCase());
    return `${type}${f.list ? '[]' : ''}`;
  };
  const keyOf = (m: Model): string[] => {
    const alone = m.fields.find((f) => args(f.attributes, '@id') !== undefined);
    return alone ? [alone.name] : listOf(args(m.attributes, '@@id'));
  };
  const table = (id: { name: string; schema: string }, columns: Column[], foreignKeys: ForeignKey[], comment: string | null): Table => ({
    id: idOf(id.schema, id.name),
    ...id,
    columns,
    foreignKeys,
    policies: [],
    guarded: null,
    comment,
  });
  const out = models.map((m) => {
    const key = keyOf(m);
    const unique = m.attributes
      .filter((a) => a.name === '@@unique')
      .map((a) => listOf(a.args))
      .filter((u) => u.length === 1)
      .flat();
    if (key.length === 1) unique.push(key[0]);
    const columns = m.fields
      .filter((f) => !related.has(f.type))
      .map((f) => ({
        name: columnOf(m, f.name),
        type: typeOf(f),
        // Prisma leaves a list's column without NOT NULL.
        nullable: (f.optional || f.list) && !key.includes(f.name),
        key: key.includes(f.name),
        unique: unique.includes(f.name) || args(f.attributes, '@unique') !== undefined,
      }));
    const foreignKeys = m.fields.flatMap((f): ForeignKey[] => {
      const to = byName.get(f.type),
        held = listOf(args(f.attributes, '@relation'), 'fields');
      return to && held.length ? [{ columns: held.map((x) => columnOf(m, x)), to: idOfModel(to) }] : [];
    });
    return table({ name: m.table, schema: m.schema }, columns, foreignKeys, m.says);
  });

  // A list on each side and no model between them: Prisma makes the table, `_AToB` or the relation's name.
  const made = new Set<string>();
  for (const m of models)
    for (const f of m.fields) {
      const other = f.list ? byName.get(f.type) : undefined;
      if (!other) continue;
      const named = text(args(f.attributes, '@relation'));
      const back = other.fields.find((x) => x !== f && x.list && x.type === m.name && text(args(x.attributes, '@relation')) === named);
      if (!back) continue;
      const [a, b] = m.name <= other.name ? [m, other] : [other, m];
      const name = `_${named ?? `${a.name}To${b.name}`}`,
        id = idOf(a.schema, name);
      if (made.has(id)) continue;
      made.add(id);
      const end = (column: string, x: Model): Column => {
        const key = x.fields.find((y) => y.name === keyOf(x)[0]);
        return { name: column, type: key ? typeOf(key) : '', nullable: false, key: true, unique: false };
      };
      out.push(
        table(
          { name, schema: a.schema },
          [end('A', a), end('B', b)],
          [
            { columns: ['A'], to: idOfModel(a) },
            { columns: ['B'], to: idOfModel(b) },
          ],
          null,
        ),
      );
    }
  return out;
}
