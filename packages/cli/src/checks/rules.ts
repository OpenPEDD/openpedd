// pedd check, `rules`: a policy with no Comes from or If broken, a decision table's case with no Result: warnings (DEC-67).
import type { Spec } from '@openpedd/reader';
import { readDoc, sectionTables } from '@openpedd/reader/markdown';
import type { Check, Context, Finding } from '../check.js';
import { none, plain } from './cells.js';

/**
 * DEC-67, the Rules item: each `## RULE-nn` of `foundations/rules/`. A `policy` says where it comes from and
 * what happens when it is broken; a decision table, its last column `Result`, answers every case. Both warn:
 * a rule is written over several conversations.
 */
function rulesCheck(model: Spec, { spec }: Context) {
  const warnings: Finding[] = [];
  for (const d of model.documents.filter((x) => x.path.startsWith(`${spec}/foundations/rules/`))) {
    const doc = readDoc(d.path, d.text);
    for (const h of doc.headings) {
      const id = h.level === 2 ? h.text.match(/^(RULE-\d+)\b/)?.[1] : null;
      if (!id) continue;
      const fields = new Map<string, string>();
      for (const t of sectionTables(doc, h)) {
        const result = plain(t.header[t.header.length - 1] ?? '').toLowerCase() === 'result' ? t.header.length - 1 : -1;
        for (const { cells, line } of t.rows) {
          if (result < 0 && cells.length === 2) fields.set(plain(cells[0]).toLowerCase(), cells[1]);
          if (result >= 0 && none(cells[result] ?? ''))
            warnings.push({
              path: d.path,
              line,
              message: `${id}: the case ${cells.slice(0, result).map(plain).join(' · ')} has no result: ask it (DEC-67)`,
            });
        }
      }
      if (plain(fields.get('kind') ?? '').toLowerCase() !== 'policy') continue;
      const missing = ['Comes from', 'If broken'].filter((k) => none(fields.get(k.toLowerCase()) ?? ''));
      if (missing.length)
        warnings.push({
          path: d.path,
          line: h.line,
          message: `${id} is a policy with no ${missing.join(' and no ')}: ask who says so, and whether it stops, warns or is allowed (DEC-67)`,
        });
    }
  }
  return { failures: [], warnings };
}

export const rules: Check = {
  name: 'rules',
  summary: "a policy with no Comes from or If broken, a decision table's case with no Result: warnings (DEC-67)",
  run: rulesCheck,
};
