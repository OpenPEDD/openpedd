// What a product's SQL migrations say of its tables that its ORM does not keep (DEC-71, DEC-72): what each one is, and
// its protection. Only those statements are read, in order: the tables themselves always come from the ORM.
import type { TablePolicy } from './schema.js';
import { idOf } from './schema-files.js';

export interface SqlSays {
  /** What each table's comment says it is: `ENT-nn`, several when it keeps several, or `system`. */
  comments: Map<string, string>;
  /** Whether each table made or changed there has row-level security. */
  guarded: Map<string, boolean>;
  policies: Map<string, TablePolicy[]>;
}

const TABLE = String.raw`(?:"?(\w+)"?\s*\.\s*)?"?(\w+)"?`;
const ALTER = String.raw`alter\s+table\s+(?:if\s+exists\s+)?(?:only\s+)?${TABLE}\s+`;
const POLICY = String.raw`(?:"([^"]+)"|(\w+))\s+on\s+${TABLE}`;
/** Each statement, by its first group: the ones after it are its own. */
const SAID = new RegExp(
  [
    String.raw`comment\s+on\s+table\s+${TABLE}\s+is\s+(?:'((?:[^']|'')*)'|null)`,
    String.raw`${ALTER}rename\s+to\s+"?(\w+)"?`,
    String.raw`${ALTER}(enable|disable)\s+row\s+level\s+security`,
    String.raw`create\s+table\s+(?:if\s+not\s+exists\s+)?${TABLE}`,
    String.raw`drop\s+table\s+(?:if\s+exists\s+)?${TABLE}`,
    String.raw`create\s+policy\s+${POLICY}([^;]*)`,
    String.raw`drop\s+policy\s+(?:if\s+exists\s+)?${POLICY}`,
  ].join('|'),
  'gi',
);

/** What the `ENT-nn`, or several with a comma between them, or the `system` a comment starts with says, whatever follows. */
export function isSaid(comment: string): string | null {
  const says = comment.match(/^\s*(ENT-\d+(?:, ?ENT-\d+)*|system)\b/i)?.[1];
  return says ? (/^system$/i.test(says) ? 'system' : says.toUpperCase().replace(/, ?/g, ', ')) : null;
}

/** What `for`, `to`, `using` and `with check` say after a policy's table. */
function policyOf(name: string, rest: string): TablePolicy {
  const flat = rest.replace(/\s+/g, ' ');
  const rule = flat.search(/\b(using|with check) ?\(/i);
  const head = rule < 0 ? flat : flat.slice(0, rule);
  return {
    name,
    for: (head.match(/\bfor (\w+)/i)?.[1] ?? 'ALL').toUpperCase(),
    roles: (head.match(/\bto (.+)$/i)?.[1] ?? '')
      .split(',')
      .map((r) => r.replace(/"/g, '').trim())
      .filter(Boolean),
    rule: rule < 0 ? '' : flat.slice(rule).trim(),
  };
}

export function sqlSays(sql: string[]): SqlSays {
  const comments = new Map<string, string>(),
    guarded = new Map<string, boolean>(),
    policies = new Map<string, TablePolicy[]>();
  const all: Map<string, unknown>[] = [comments, guarded, policies];
  const id = (schema: string | undefined, name: string) => idOf(schema ?? 'public', name);
  for (const text of sql)
    for (const m of text.replace(/^\s*--.*$/gm, '').matchAll(SAID)) {
      if (m[2]) {
        const says = isSaid(m[3] ?? '');
        if (says) comments.set(id(m[1], m[2]), says);
        else comments.delete(id(m[1], m[2]));
      } else if (m[5]) {
        // A renamed table keeps what was said of it, and a dropped one loses it.
        for (const of of all) {
          const kept = of.get(id(m[4], m[5]));
          of.delete(id(m[4], m[5]));
          if (kept !== undefined) of.set(id(m[4], m[6]), kept);
        }
      } else if (m[8]) guarded.set(id(m[7], m[8]), /^enable$/i.test(m[9]));
      else if (m[11]) {
        if (!guarded.has(id(m[10], m[11]))) guarded.set(id(m[10], m[11]), false);
      } else if (m[13]) for (const of of all) of.delete(id(m[12], m[13]));
      else if (m[17]) {
        const table = id(m[16], m[17]);
        policies.set(table, [...(policies.get(table) ?? []), policyOf(m[14] ?? m[15], m[18])]);
      } else {
        const table = id(m[21], m[22]);
        policies.set(
          table,
          (policies.get(table) ?? []).filter((p) => p.name !== (m[19] ?? m[20])),
        );
      }
    }
  return { comments, guarded, policies };
}
