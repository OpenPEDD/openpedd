// The first draft of what one side has and the other does not (DEC-73): the tables of the entities that have none,
// in the project's ORM, and the entity of each table that is none. Text for a person to review; nothing is written here.
import { posix } from 'node:path';
import type { Prep } from './prep.js';
import { prep } from './prep.js';
import { relationsOf } from './relations.js';
import type { Table } from './schema.js';
import type { ViewSources } from './sources.js';
import type { Spec } from './spec.js';
import { meet, OWN, plurals, schemaOf, snake } from './tables.js';

type Kind = 'text' | 'integer' | 'numeric' | 'boolean' | 'date' | 'timestamp' | 'uuid' | 'json';
interface DraftColumn {
  name: string;
  kind: Kind;
  nullable: boolean;
  list: boolean;
  /** The table it points to. */
  to: string | null;
  /** The only values it takes. */
  values: string[];
  /** What the person has to look at. */
  note: string | null;
}
interface DraftTable {
  id: string;
  title: string;
  name: string;
  path: string;
  columns: DraftColumn[];
  unique: string[];
}

export interface TablesDraft {
  format: 'drizzle' | 'prisma';
  /** The code of the tables; empty when no entity lacks one. */
  text: string;
  /** The entities it draws, by ID. */
  entities: string[];
  /** What it could not decide, a sentence each. */
  left: string[];
}
export interface EntitiesDraft {
  /** Each new file of the spec, by its path. */
  files: Map<string, string>;
  /** The table each one comes from, by the ID it takes. */
  tables: Map<string, string>;
  left: string[];
}

const plain = (s: string): string =>
  s
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`/g, '')
    .trim();
const camel = (s: string): string => s.replace(/_([a-z0-9])/g, (_, x: string) => x.toUpperCase());
const pascal = (s: string): string => camel(`_${s}`);
// *Agency records* is several already; *Status* and *Address* are one.
const plural = (n: string): string =>
  /[^su]s$/.test(n) ? n : /[^aeiou]y$/.test(n) ? `${n.slice(0, -1)}ies` : /(s|x|z|ch|sh)$/.test(n) ? `${n}es` : `${n}s`;
const singular = (n: string): string =>
  n
    .replace(/ies$/, 'y')
    .replace(/(s|x|z|ch|sh)es$/, '$1')
    .replace(/([^s])s$/, '$1');

/** What the spec's words for a type are in a database. */
const WORDS: [RegExp, Kind][] = [
  [/^(yes · no|yes\/no|boolean|bool)$/i, 'boolean'],
  [/^(number|integer|int|count|days|hours|minutes)$/i, 'integer'],
  [/^(money|amount|decimal|percentage|percent|numeric)$/i, 'numeric'],
  [/^(date and time|datetime|timestamp|timestamptz|time|moment)$/i, 'timestamp'],
  [/^(date|day)$/i, 'date'],
  [/^(text|string|email|e-mail|url|link|phone|address|name)$/i, 'text'],
  [/^(json|object)$/i, 'json'],
  [/^(id|uuid)$/i, 'uuid'],
];

function columnOf(name: string, said: string): DraftColumn {
  const type = plain(said);
  const base = type.replace(/\?$/, '').replace(/\[\]$/, '').trim();
  const col: DraftColumn = {
    name: snake(name),
    kind: 'text',
    nullable: /\?(\[\])?$/.test(type),
    list: /\[\]\??$/.test(type),
    to: null,
    values: [],
    note: null,
  };
  const known = WORDS.find(([re]) => re.test(base))?.[1];
  if (known) return { ...col, kind: known };
  const parts = base.split(/\s*·\s*/);
  if (parts.length > 1 && !parts.some((p) => WORDS.some(([re]) => re.test(p)))) return { ...col, values: parts };
  return { ...col, note: type ? `the spec says "${type}"` : 'the spec gives no type' };
}

/** The tables the entities with none would have, or those of `ids`, as the project's ORM writes them. */
export function draftTables(model: Spec, sources: ViewSources, ids: string[] = []): TablesDraft {
  const c = prep(model, sources);
  const schema = schemaOf(c);
  const format = schema?.format === 'prisma' ? 'prisma' : 'drizzle';
  const met = schema ? meet(c, schema) : [];
  const left: string[] = [];
  const tableOf = new Map<string, string>();
  for (const m of met) for (const e of m.entities) if (!tableOf.has(e.id)) tableOf.set(e.id, m.table.id);
  // As the project names its own: singular when most of its tables are.
  const alone = met.filter((m) => m.entities.length === 1 && m.table.name === snake(m.entities[0].name)).length;
  const nameOf = (name: string) => (alone * 2 > met.filter((m) => m.entities.length === 1).length ? snake(name) : plural(snake(name)));
  for (const id of ids)
    if (!c.entities.has(id)) left.push(`${id} is no entity of this spec`);
    else if (tableOf.has(id)) left.push(`${id} already has its table, \`${tableOf.get(id)}\``);
  const missing = [...c.entities.values()]
    .filter((e) => e.fields.some((f) => f.type) && !tableOf.has(e.id) && (!ids.length || ids.includes(e.id)))
    .sort((a, b) => a.id.localeCompare(b.id, undefined, { numeric: true }));
  for (const e of missing) tableOf.set(e.id, nameOf(e.name));

  const drafts = new Map<string, DraftTable>(
    missing.map((e) => [e.id, { id: e.id, title: e.name, name: tableOf.get(e.id)!, path: e.path, columns: [], unique: [] }]),
  );
  const joins = new Map<string, DraftTable>();
  const key = (to: string, name: string, nullable: boolean): DraftColumn => ({
    name: `${snake(name).replace(/_id$/, '')}_id`,
    kind: 'uuid',
    nullable,
    list: false,
    to: tableOf.get(to) ?? null,
    values: [],
    note: tableOf.has(to) ? null : `${to} has no table`,
  });
  /** How many of `from` a field of `to` holds. */
  const back = (from: string, to: string) => {
    const e = c.entities.get(to)!;
    return e.fields.flatMap((f) => relationsOf(c, e, { ...f, holds: '' })).find((r) => r.to === from)?.ends ?? null;
  };
  for (const e of missing) {
    const draft = drafts.get(e.id)!;
    for (const f of e.fields) {
      const names = f.name
        .split(/\s*·\s*/)
        .map(plain)
        .filter(Boolean);
      if (/\b(derived|computed|calculated)\b/i.test(f.type)) continue;
      const relation = relationsOf(c, e, { ...f, holds: '' })[0];
      if (relation && relation.ends !== 'many') {
        for (const n of names) draft.columns.push(key(relation.to, n, relation.ends === 'optional'));
        continue;
      }
      if (relation) {
        const other = back(e.id, relation.to);
        if (other && other !== 'many') continue;
        const target = c.entities.get(relation.to)!;
        if (other === 'many') {
          const pair = [e.id, relation.to].sort();
          if (
            !joins.has(pair.join()) &&
            !met.some((m) => m.is === 'join' && pair.every((id) => m.table.foreignKeys.some((k) => k.to === tableOf.get(id))))
          )
            joins.set(pair.join(), {
              id: pair.join(', '),
              title: pair.map((id) => c.entities.get(id)!.name).join(' and '),
              name: pair.map((id) => snake(c.entities.get(id)!.name)).join('_'),
              path: '',
              columns: pair.map((id) => key(id, c.entities.get(id)!.name, false)),
              unique: [],
            });
        } else if (drafts.has(relation.to)) drafts.get(relation.to)!.columns.push(key(e.id, e.name, false));
        else left.push(`${e.id} holds many of ${relation.to}: \`${tableOf.get(relation.to) ?? target.name}\` needs a column \`${snake(e.name)}_id\``);
        continue;
      }
      const types = plain(f.type).split(/\s*·\s*/);
      names.forEach((n, i) => {
        const said = names.length > 1 && types.length === names.length ? types[i] : f.type;
        const col = columnOf(n, said);
        if (e.states.length && /^(state|status)$/i.test(plain(said).replace(/\?$/, '')))
          Object.assign(col, { note: null, values: e.states.map((s) => plain(s.name)) });
        if (!OWN.test(col.name)) draft.columns.push(col);
      });
    }
    if (e.states.length && !draft.columns.some((x) => x.values.length && x.values.length === e.states.length))
      left.push(`${e.id} has states and no field holds them: they are derived, or a field is missing`);
    const keys = (e.doc.text.match(/\*\*Key:\*\*\s*([^\n(]+)/)?.[1] ?? '').split(/[,·]| and /).map((k) => snake(plain(k).replace(/\.$/, '')));
    const held = keys.map((k) => draft.columns.find((x) => x.name === k || x.name === `${k}_id`)?.name);
    if (held.length && held.every(Boolean)) draft.unique = held as string[];
  }
  const all = [...drafts.values(), ...joins.values()];
  // Two fields may say the same column, and a relation may be said on both sides: the first, which its own entity wrote.
  for (const t of all)
    t.columns = t.columns.filter((x, i, xs) => {
      const first = xs.findIndex((y) => y.name === x.name);
      if (first !== i && xs[first].to !== x.to)
        left.push(`${t.id}: \`${x.name}\` would be two things, \`${xs[first].to}\` and \`${x.to}\`: only the first is drawn`);
      return first === i;
    });
  return { format, text: all.length ? (format === 'prisma' ? asPrisma(all) : asDrizzle(all)) : '', entities: missing.map((e) => e.id), left };
}

const quote = (s: string): string => `'${s.replace(/'/g, "''")}'`;

function asDrizzle(all: DraftTable[]): string {
  const used = new Set(['pgTable', 'uuid', 'timestamp']);
  const code = (k: Kind, name: string): string => {
    const fn = {
      text: 'text',
      integer: 'integer',
      numeric: 'numeric',
      boolean: 'boolean',
      date: 'date',
      timestamp: 'timestamp',
      uuid: 'uuid',
      json: 'jsonb',
    }[k];
    used.add(fn);
    const named = camel(name) === name ? '' : `'${name}'`;
    const more = k === 'timestamp' ? '{ withTimezone: true }' : k === 'numeric' ? '{ precision: 12, scale: 2 }' : '';
    return `${fn}(${[named, more].filter(Boolean).join(', ')})`;
  };
  const tables = all.map((t) => {
    const lines = ['  id: uuid().defaultRandom().primaryKey(),'];
    const rules: string[] = [];
    for (const x of t.columns) {
      let s = `  ${camel(x.name)}: ${code(x.kind, x.name)}`;
      if (x.list) s += '.array()';
      if (!x.nullable) s += '.notNull()';
      if (x.to) {
        used.add('type AnyPgColumn');
        s += `.references((): AnyPgColumn => ${camel(x.to.replace(/^.*\./, ''))}.id)`;
      }
      lines.push(`${s},${x.note ? ` // To confirm: ${x.note}` : ''}`);
      if (x.values.length) {
        used.add('check');
        rules.push(`  check('${t.name}_${x.name}_check', sql\`\${t.${camel(x.name)}} in (${x.values.map(quote).join(', ')})\`),`);
      }
    }
    if (t.unique.length || !t.path) {
      used.add('unique');
      rules.push(`  unique('${t.name}_key').on(${(t.path ? t.unique : t.columns.map((x) => x.name)).map((n) => `t.${camel(n)}`).join(', ')}),`);
    }
    lines.push(`  createdAt: ${code('timestamp', 'created_at')}.defaultNow().notNull(),`);
    if (t.path) lines.push(`  updatedAt: ${code('timestamp', 'updated_at')}.defaultNow().notNull(),`);
    return `/** ${t.id} · ${t.title}. */\nexport const ${camel(t.name)} = pgTable.withRLS('${t.name}', {\n${lines.join('\n')}\n}${rules.length ? `, (t) => [\n${rules.join('\n')}\n]` : ''});`;
  });
  return [
    '// A draft: review each type. With no policy written, nobody reads or changes a row: say who may.',
    used.has('check') ? "import { sql } from 'drizzle-orm';" : null,
    `import { ${[...used].sort((a, b) => a.replace('type ', '').localeCompare(b.replace('type ', ''))).join(', ')} } from 'drizzle-orm/pg-core';`,
    '',
    tables.join('\n\n'),
    '',
  ]
    .filter((x) => x !== null)
    .join('\n');
}

function asPrisma(all: DraftTable[]): string {
  const model = (table: string) => pascal(singular(table.replace(/^.*\./, '')));
  const kinds: Record<Kind, string> = {
    text: 'String',
    integer: 'Int',
    numeric: 'Decimal @db.Decimal(12, 2)',
    boolean: 'Boolean',
    date: 'DateTime @db.Date',
    timestamp: 'DateTime @db.Timestamptz',
    uuid: 'String @db.Uuid',
    json: 'Json',
  };
  const role = (x: DraftColumn) => x.name.replace(/_id$/, '');
  /** Two relations to one model, one with itself, or one each way, are told apart by a name. */
  const told = (t: DraftTable, x: DraftColumn) =>
    x.to === t.name || t.columns.filter((y) => y.to === x.to).length > 1 || all.some((o) => o.name === x.to && o.columns.some((y) => y.to === t.name))
      ? `"${model(t.name)}${pascal(role(x))}", `
      : '';
  const tables = all.flatMap((t) => {
    const enums: string[] = [];
    const lines = ['  id String @id @default(uuid()) @db.Uuid'];
    for (const x of t.columns) {
      const own = camel(x.name);
      let [type, ...rest] = kinds[x.kind].split(' ');
      let note = x.note;
      if (x.values.length)
        if (x.values.every((v) => /^[A-Za-z]\w*$/.test(v))) {
          type = `${model(t.name)}${pascal(x.name)}`;
          enums.push(`enum ${type} {\n${x.values.map((v) => `  ${v}`).join('\n')}\n}`);
        } else note = `only ${x.values.join(', ')}`;
      if (own !== x.name) rest = [`@map("${x.name}")`, ...rest];
      lines.push(
        `  ${own} ${type}${x.list ? '[]' : x.nullable ? '?' : ''}${rest.length ? ` ${rest.join(' ')}` : ''}${note ? ` // To confirm: ${note}` : ''}`,
      );
      if (x.to)
        lines.push(`  ${own.replace(/Id$/, '')} ${model(x.to)}${x.nullable ? '?' : ''} @relation(${told(t, x)}fields: [${own}], references: [id])`);
    }
    // Prisma asks for the other side of each relation too.
    for (const from of all)
      for (const x of from.columns.filter((y) => y.to === t.name)) {
        const name = told(from, x);
        lines.push(
          `  ${camel(from.name)}${name ? `As${pascal(role(x))}` : ''} ${model(from.name)}[]${name ? ` @relation(${name.replace(', ', '')})` : ''}`,
        );
      }
    lines.push('  createdAt DateTime @default(now()) @map("created_at") @db.Timestamptz');
    if (t.path) lines.push('  updatedAt DateTime @updatedAt @map("updated_at") @db.Timestamptz');
    const unique = t.path ? t.unique : t.columns.map((x) => x.name);
    if (unique.length) lines.push('', `  @@unique([${unique.map(camel).join(', ')}])`);
    lines.push(`${unique.length ? '' : '\n'}  @@map("${t.name}")`);
    return [`${t.path ? `/// ${t.id}\n` : `// ${t.title}\n`}model ${model(t.name)} {\n${lines.join('\n')}\n}`, ...enums];
  });
  return [
    '// A draft: review each type. A relation to a model that was there already needs its other side: `prisma format` adds it.',
    '// The protection of each table is written in the SQL of its migration, `enable row level security` and who may see each row.',
    '',
    tables.join('\n\n'),
    '',
  ].join('\n');
}

const SAID: [RegExp, string][] = [
  [/^bool/i, 'yes · no'],
  [/^(small|big)?int|^serial/i, 'number'],
  [/^(numeric|decimal|money|real|double)/i, 'decimal'],
  [/^timestamp/i, 'date and time'],
  [/^date$/i, 'date'],
  [/^json/i, 'object'],
];

/** The entity each table that is none would be, or those of `names`, as files of the spec to complete. */
export function draftEntities(model: Spec, sources: ViewSources, { names = [], today }: { names?: string[]; today: string }): EntitiesDraft {
  const c = prep(model, sources);
  const schema = schemaOf(c);
  const left: string[] = [];
  const met = schema ? meet(c, schema) : [];
  for (const n of names) {
    const m = met.find((x) => x.table.id === n);
    if (!m) left.push(`\`${n}\` is no table of the schema`);
    else if (m.is !== 'unknown') left.push(`\`${n}\` already is ${m.entities.map((e) => e.id).join(', ') || m.is}`);
  }
  const unknown = met.filter((m) => m.is === 'unknown' && (!names.length || names.includes(m.table.id)));
  const { dir, owner } = home(c);
  // An ID is never used again, also one only cited or in the history of a change.
  const cited = model.documents.flatMap((d) => [...d.text.matchAll(/\bENT-(\d+)/g)].map((x) => Number(x[1])));
  let next = Math.max(0, ...cited);
  const idOf = new Map<string, string>();
  for (const m of met) if (m.entities.length) idOf.set(m.table.id, m.entities[0].id);
  for (const m of unknown) idOf.set(m.table.id, `ENT-${String(++next).padStart(2, '0')}`);
  const files = new Map<string, string>(),
    tables = new Map<string, string>();
  for (const { table: t } of unknown) {
    const id = idOf.get(t.id)!;
    const words = singular(snake(t.name)).replace(/_/g, ' ');
    const title = words[0].toUpperCase() + words.slice(1);
    let path = posix.join(dir, `${words.replace(/ /g, '-')}.md`);
    if (model.documents.some((d) => d.path === path)) path = path.replace(/\.md$/, '-table.md');
    files.set(path, entityText(t, id, title, { idOf, owner, today }));
    tables.set(id, t.id);
    if (!plurals(snake(title)).includes(snake(t.name))) left.push(`\`${t.id}\` does not meet the name *${title}*: its comment has to say \`${id}\``);
    for (const x of t.columns)
      if (/^(state|status)$/i.test(x.name))
        left.push(`${id}: the values of \`${x.name}\` are its states, to write with what moves it from one to the next`);
  }
  return { files, tables, left };
}

/** Where the entities are, and who answers for them. */
function home(c: Prep): { dir: string; owner: string } {
  const one = [...c.entities.values()][0];
  const path = one?.path ?? posix.join(c.root, 'foundations/domain/index.md');
  const from = c.docOf.get(posix.join(posix.dirname(path), 'index.md')) ?? one?.doc;
  return { dir: posix.dirname(path), owner: from?.text.match(/^owner:\s*(.+)$/m)?.[1].trim() ?? 'TBD' };
}

function entityText(
  t: Table,
  id: string,
  title: string,
  { idOf, owner, today }: { idOf: Map<string, string>; owner: string; today: string },
): string {
  const own = t.columns.filter((x) => !OWN.test(snake(x.name)));
  const rows = own.map((x) => {
    const fk = t.foreignKeys.find((f) => f.columns.length === 1 && f.columns[0] === x.name);
    const to = fk && idOf.get(fk.to);
    const name = fk ? snake(x.name).replace(/_id$/, '') : snake(x.name);
    const type = to
      ? `\`${to}${x.nullable ? '?' : ''}\``
      : `${SAID.find(([re]) => re.test(x.type))?.[1] ?? 'text'}${/\[\]$/.test(x.type) ? '[]' : ''}${x.nullable ? '?' : ''}`;
    return `| \`${name}\` | ${type} | ${fk && !to ? `To write. In the code, a row of \`${fk.to}\`` : 'To write'} |`;
  });
  const keys = t.columns.filter((x) => x.key).map((x) => x.name);
  const ends = t.foreignKeys.filter((f) => f.columns.length === 1 && keys.includes(f.columns[0])).map((f) => idOf.get(f.to));
  const joins = keys.length === 2 && ends.length === 2 && ends.every(Boolean);
  const unique = own.filter((x) => x.unique && !x.key).map((x) => `\`${snake(x.name)}\``);
  const key = joins ? 'the two it joins' : unique.length ? unique[0] : 'its own';
  return `---
title: "${id} · ${title}"
description: To write
owner: ${owner}
version: "0.1"
updated: "${today}"
---

# ${id} · ${title}

**To write:** what it is and why it matters, in the client's words. Drafted from the table \`${t.id}\`.

**Kind:** ${joins ? `associative, of \`${ends[0]}\` and \`${ends[1]}\`` : 'strong'} · **Key:** ${key}

## Fields

| Field | Type | What it holds |
|---|---|---|
${rows.join('\n')}
`;
}
