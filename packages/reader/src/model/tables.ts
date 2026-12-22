// Each table of the schema against the entity it is (DEC-39, DEC-71): which meets which, and what each one has
// that the other does not. A person resolves each difference; nothing is copied.
import type { Entity, EntityField, Prep } from './prep.js';
import type { Relation } from './relations.js';
import { relationsOf } from './relations.js';
import type { Schema, Table } from './schema.js';
import { readSchema } from './schema.js';

export type Answer = 'current' | 'different' | 'missing in the code' | 'undocumented' | 'not comparable';
export interface Compared {
  /** `ENT-nn` or the table, then the field or the column. */
  what: string;
  inSpec: string;
  inCode: string;
  answer: Answer;
}
/** What a table is: an entity, a join of two with nothing of its own, one only the system needs, or nobody said. */
export interface Met {
  table: Table;
  is: 'entity' | 'join' | 'system' | 'unknown';
  entity: Entity | null;
}

const cache = new WeakMap<Prep, Schema | null>();

/** The schema `views.data-model` names, read once per reading. */
export function schemaOf(c: Prep): Schema | null {
  if (!cache.has(c)) {
    const files = c.sources.files;
    cache.set(
      c,
      readSchema(
        c.sources.workspace?.views?.['data-model'],
        files instanceof Map ? files : new Map(Object.entries((files ?? {}) as Record<string, string>)),
      ),
    );
  }
  return cache.get(c)!;
}

const snake = (s: string): string =>
  s
    .replace(/([a-z0-9])([A-Z])/g, '$1_$2')
    .replace(/[^A-Za-z0-9]+/g, '_')
    .toLowerCase();
const bare = (s: string): string => s.replace(/[^A-Za-z0-9]/g, '').toLowerCase();
const plurals = (n: string): string[] => [n, `${n}s`, `${n}es`, ...(/[^aeiou]y$/.test(n) ? [`${n.slice(0, -1)}ies`] : [])];

/** Only its two foreign keys, and when it was made: a relation, not a thing the business keeps. */
const isJoin = (t: Table): boolean => {
  const held = new Set(t.foreignKeys.flatMap((f) => f.columns));
  return t.foreignKeys.length === 2 && t.columns.every((x) => held.has(x.name) || OWN.test(snake(x.name)));
};
/** What a table has for itself, whatever it holds: its key and when a row was made or changed. */
const OWN = /^(id|created_at|updated_at)$/;

export function meet(c: Prep, schema: Schema): Met[] {
  const byName = new Map<string, Entity>();
  for (const e of c.entities.values()) for (const n of plurals(snake(e.name))) if (!byName.has(n)) byName.set(n, e);
  return schema.tables.map((table): Met => {
    if (table.comment === 'system') return { table, is: 'system', entity: null };
    const entity = table.comment ? c.entities.get(table.comment) : byName.get(snake(table.name));
    if (entity) return { table, is: 'entity', entity };
    return { table, is: !table.comment && isJoin(table) ? 'join' : 'unknown', entity: null };
  });
}

/** Each name a field's cell holds: `id · branch` is two. */
const namesOf = (f: EntityField): string[] =>
  f.name
    .split(/\s*·\s*/)
    .map((x) => x.replace(/`/g, '').trim())
    .filter(Boolean);
/** Made from others, so never a column of its own. */
const MADE = /\b(derived|computed|calculated)\b/i;

export function compare(c: Prep, met: Met[]): Compared[] {
  const out: Compared[] = [];
  const entityOf = new Map(met.filter((m) => m.entity).map((m) => [m.table.id, m.entity!.id]));
  const joins = met
    .filter((m) => m.is === 'join' || m.is === 'entity')
    .map((m) => ({ table: m.table.id, ends: m.table.foreignKeys.map((f) => entityOf.get(f.to)), join: m.is === 'join' }));
  for (const e of c.entities.values()) {
    // An entity with no type in any field is never stored (Domain, how an entity is written).
    if (!e.fields.some((f) => f.type)) continue;
    const mine = met.filter((m) => m.entity === e).map((m) => m.table);
    const row = (name: string, inSpec: string, inCode: string, answer: Answer) =>
      out.push({ what: name ? `${e.id} · ${name}` : e.id, inSpec, inCode, answer });
    if (!mine.length) {
      row('', e.name, '', 'missing in the code');
      continue;
    }
    row('', e.name, mine.map((t) => t.id).join(', '), 'current');
    const columns = mine.flatMap((t) =>
      t.columns.map((x) => ({ ...x, at: t, fk: t.foreignKeys.find((f) => f.columns.length === 1 && f.columns[0] === x.name) })),
    );
    const used = new Set<(typeof columns)[number]>();
    const named = (n: string) =>
      columns.find((x) => bare(x.name) === bare(n)) ?? columns.find((x) => x.fk && bare(snake(x.name).replace(/_id$/, '')) === bare(n));
    const late: { name: string; type: string; relation: Relation }[] = [];
    for (const f of e.fields)
      for (const name of namesOf(f)) {
        const relation = f.type ? relationsOf(c, e, { ...f, holds: '' })[0] : undefined;
        if (relation?.ends === 'many') {
          // Held on the other side, or by a table between the two.
          const back = joins.find((j) =>
            j.join ? j.ends.includes(e.id) && j.ends.includes(relation.to) : entityOf.get(j.table) === relation.to && j.ends.includes(e.id),
          );
          row(name, f.type, back?.table ?? '', back ? 'current' : MADE.test(f.type) ? 'not comparable' : 'missing in the code');
          continue;
        }
        const column = named(name);
        if (!column) {
          if (relation) late.push({ name, type: f.type, relation });
          else row(name, f.type, '', MADE.test(f.type) ? 'not comparable' : 'missing in the code');
          continue;
        }
        used.add(column);
        const says = `${column.at.id}.${column.name} ${column.type}${column.nullable ? ', may be empty' : ''}`;
        const differs = relation && (entityOf.get(column.fk?.to ?? '') !== relation.to || column.nullable !== (relation.ends === 'optional'));
        row(name, f.type, says, differs ? 'different' : 'current');
      }
    // A relation with a name of its own meets the only foreign key left to that entity.
    for (const { name, type, relation } of late) {
      const left = columns.filter((x) => !used.has(x) && x.fk && entityOf.get(x.fk.to) === relation.to);
      if (left.length !== 1) {
        row(name, type, '', MADE.test(type) ? 'not comparable' : 'missing in the code');
        continue;
      }
      used.add(left[0]);
      const optional = relation.ends === 'optional';
      row(
        name,
        type,
        `${left[0].at.id}.${left[0].name} ${left[0].type}${left[0].nullable ? ', may be empty' : ''}`,
        left[0].nullable === optional ? 'current' : 'different',
      );
    }
    for (const x of columns) if (!used.has(x) && !OWN.test(snake(x.name))) row(`${x.at.id}.${x.name}`, '', x.type, 'undocumented');
  }
  for (const m of met) if (m.is === 'unknown') out.push({ what: m.table.id, inSpec: '', inCode: m.table.id, answer: 'undocumented' });
  return out;
}
