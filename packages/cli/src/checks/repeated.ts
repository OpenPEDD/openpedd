// pedd check, `repeated`: a datum written outside the item that decides it: a PRD's permission matrix, a transition's `By`, a long glossary line next to its `Defined in`: warnings (DEC-68).
import { posix } from 'node:path';
import type { Spec } from '@openpedd/reader';
import { readDoc } from '@openpedd/reader/markdown';
import type { Check, Context, Finding } from '../check.js';
import { none, plain } from './cells.js';

/** Each table right under a heading that matches, with its header as plain text. */
const tablesAfter = (d: { path: string; text: string }, heading: RegExp) =>
  readDoc(d.path, d.text)
    .tables.filter((t) => t.section && heading.test(t.section.text))
    .map((t) => ({ ...t, header: t.header.map(plain) }));

/** A glossary line next to its `Defined in`: one short line, the rest lives where it is decided (DEC-68). */
export const GLOSS_WORDS = 20;

/**
 * DEC-68: each datum lives in the item that decides it, the others link to it. What is written twice, by
 * where it sits and never by its wording, is a warning: a project written before still reads.
 */
function repeatedCheck(model: Spec, { spec }: Context) {
  const warnings: Finding[] = [];
  for (const prd of model.prds) {
    const d = model.documents.find((x) => x.path === prd.path);
    if (!d || posix.basename(prd.path) === 'README.md') continue;
    for (const t of tablesAfter(d, /^permissions$/i)) {
      if (/^action$/i.test(t.header[0] ?? '') && t.header.length > 1)
        warnings.push({
          path: d.path,
          line: t.line,
          message: `its Permissions say who may do each action, as Roles & Permissions already does: name them under ## Actions, with no roles (DEC-68)`,
        });
    }
  }
  for (const d of model.documents.filter((x) => x.path.startsWith(`${spec}/foundations/domain/`))) {
    for (const t of tablesAfter(d, /^transitions$/i)) {
      const by = t.header.findIndex((h) => /^by$/i.test(h));
      const row = by < 0 ? null : t.rows.find((r) => !none(r.cells[by] ?? ''));
      if (row)
        warnings.push({
          path: d.path,
          line: row.line,
          message: `its Transitions say who fires each one (\`By\`): start \`When\` with what fires it, an action or an event, and drop \`By\`; who may do an action is in Roles & Permissions (DEC-68)`,
        });
    }
  }
  const glossary = model.documents.find((x) => x.path === `${spec}/foundations/glossary.md`);
  for (const t of glossary ? tablesAfter(glossary, /.*/) : []) {
    const is = t.header.findIndex((h) => /^is$/i.test(h)),
      def = t.header.findIndex((h) => /^defined in$/i.test(h));
    if (is < 0 || def < 0) continue;
    for (const r of t.rows) {
      const words = plain(r.cells[is] ?? '')
        .split(/\s+/)
        .filter(Boolean).length;
      if (!none(r.cells[def] ?? '') && words > GLOSS_WORDS)
        warnings.push({
          path: glossary!.path,
          line: r.line,
          message: `${plain(r.cells[0] ?? '')} has its own page and ${words} words here: leave one line of ${GLOSS_WORDS} at most (DEC-68)`,
        });
    }
  }
  return { failures: [], warnings };
}

export const repeated: Check = {
  name: 'repeated',
  summary:
    "a datum written outside the item that decides it: a PRD's permission matrix, a transition's `By`, a long glossary line next to its `Defined in`: warnings (DEC-68)",
  run: repeatedCheck,
};
