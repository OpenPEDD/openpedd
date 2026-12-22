// What an entity's field says of another entity: a field that names one, by link or by ID, is a relation, and
// its type says how many it holds (Domain, how an entity is written).
import { posix } from 'node:path';
import { idsIn } from './ids.js';
import type { Entity, EntityField, Prep } from './prep.js';

/** `ENT-nn` holds one, `ENT-nn?` zero or one, `ENT-nn[]` many. */
export interface Relation {
  to: string;
  ends: 'one' | 'optional' | 'many';
}

export function relationsOf(c: Prep, e: Entity, f: EntityField): Relation[] {
  const byFile = new Map([...c.entities.values()].map((x) => [x.path, x.id]));
  const text = `${f.type} ${f.holds}`;
  const linked = [...text.matchAll(/\]\(([^)#\s]+\.md)/g)]
    .map((m) => byFile.get(posix.normalize(posix.join(posix.dirname(e.path), m[1]))))
    .filter((x): x is string => !!x);
  const named = idsIn(text).filter((x) => c.entities.has(x));
  const ends = /\[\]/.test(f.type) ? 'many' : /(ENT-\d+|\))`?\?/.test(f.type) ? 'optional' : 'one';
  return [...new Set([...linked, ...named])].filter((to) => to !== e.id || named.includes(to)).map((to) => ({ to, ends }));
}
