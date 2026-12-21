// pedd check, `diagrams`: a flow that names an outside service or something asynchronous and has no sequence: a warning (ARCH-24, DEC-50).
import type { Spec } from '@openpedd/reader';
import { readDoc } from '@openpedd/reader/markdown';
import type { Check, Finding } from '../check.js';

/** What makes a flow need a sequence, in words a steps table uses, in English or Spanish (ARCH-24, when a diagram is drawn). */
const NEEDS_SEQUENCE =
  /\b(webhooks?|callbacks?|queues?|queued|scheduled jobs?|cron|retr(?:y|ies|ied)|asynchronous(?:ly)?|async|third[- ]party|outside services?|external services?|payment provider|OAuth|signed tokens?|segundo plano|servicios? externos?|pasarela de pagos?|tareas? programadas?|as[ií]ncronic[oa]s?|as[ií]ncron[oa]s?)\b/i;

function diagramsCheck(model: Spec) {
  const warnings: Finding[] = [];
  for (const prd of model.prds) {
    const doc = model.documents.find((d) => d.path === prd.path);
    if (!doc) continue;
    const { headings, lines } = readDoc(doc.path, doc.text);
    for (const h of headings) {
      if (h.level < 2 || h.level > 4 || !/^F\d+\b/.test(h.text)) continue;
      const next = headings.find((x) => x.line > h.line && x.level <= h.level);
      const sequence = headings.some((x) => x.line > h.line && (!next || x.line < next.line) && /^sequence\b/i.test(x.text));
      const word =
        !sequence &&
        lines
          .slice(h.line, next ? next.line - 1 : undefined)
          .join('\n')
          .match(NEEDS_SEQUENCE);
      if (word)
        warnings.push({
          path: prd.path,
          line: h.line,
          message: `${h.text} names "${word[0]}" and has no #### Sequence: architect can draw one with you (ARCH-24)`,
        });
    }
  }
  return { failures: [], warnings };
}

export const diagrams: Check = {
  name: 'diagrams',
  summary: 'a flow that names an outside service or something asynchronous and has no sequence: a warning (ARCH-24, DEC-50)',
  run: diagramsCheck,
};
