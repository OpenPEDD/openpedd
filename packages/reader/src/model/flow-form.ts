// The form of a use case in a PRD (DEC-59), as appendix A of Anda writes it: under `### F<n> · <name>`, a table
// with its fields, the main scenario's steps, then each `#### Alternative 3a · <if>` and `#### Exception 3b · <if>`
// with steps of its own and where it ends, and `#### Variations`.
//
// A flow written before (a steps table, its other paths in one table of the section) has none of it: `null`.
import { tables } from '../markdown.js';

export interface FormStep {
  n: string;
  role: string;
  does: string;
}
/** Where a scenario ends: the goal reached, not reached, or back at a step of the main scenario. */
export interface FormEnd {
  how: 'success' | 'failure' | 'returns';
  step: string | null;
  text: string;
}
/** Another way through the use case. `line` counts from the flow's heading, which is 0. */
export interface FormPath {
  id: string;
  kind: 'alternate' | 'exception';
  step: string;
  name: string;
  steps: FormStep[];
  end: FormEnd | null;
  line: number;
}
export interface FlowForm {
  scope: string;
  goal: string;
  preconditions: string;
  primary: string;
  secondary: string;
  end: FormEnd | null;
  paths: FormPath[];
  variations: string[];
}

const strip = (s: string | undefined): string => (s ?? '').replace(/[`*]/g, '').trim();
const FIELDS: [keyof FlowForm, RegExp][] = [
  ['scope', /^scope( (and|&) level)?$/i],
  ['goal', /^goal( in context)?$/i],
  ['preconditions', /^preconditions?$/i],
  ['primary', /^primary actors?$/i],
  ['secondary', /^secondary actors?$/i],
];

function stepsOf(text: string): FormStep[] {
  const at = (h: string[], re: RegExp) => h.findIndex((x) => re.test(strip(x)));
  const t = tables(text).find((x) => at(x.header, /^step$/i) >= 0);
  return t
    ? t.rows.map((r) => ({
        n: strip(r[at(t.header, /^step$/i)]),
        role: strip(r[at(t.header, /^role$/i)]),
        does: (r[at(t.header, /^does$/i)] ?? '').trim(),
      }))
    : [];
}

/** The line that says how it ends: `Ends in success: …`, `Ends in failure: …`, `Returns to step 4`. */
function endOf(text: string): FormEnd | null {
  for (const l of text.split('\n')) {
    const ends = l.match(/^\s*Ends in (success|failure)\b[\s:.,·]*(.*)$/i),
      back = l.match(/^\s*Returns to step\s+`?(\w+)`?[\s:.,·]*(.*)$/i);
    if (ends) return { how: ends[1].toLowerCase() as 'success' | 'failure', step: null, text: ends[2].trim() };
    if (back) return { how: 'returns', step: back[1], text: back[2].trim() };
  }
  return null;
}

/** The form of one flow, from its text: its `### F<n>` heading to the next one. */
export function flowForm(text: string): FlowForm | null {
  // Its own part, then each `####` with its lines; code is blanked, so the lines still count.
  const parts: { head: string; line: number; body: string[] }[] = [{ head: '', line: 0, body: [] }];
  let fenced = false;
  text
    .split('\n')
    .slice(1)
    .forEach((l, i) => {
      const fence = /^\s*```/.test(l);
      if (fence) fenced = !fenced;
      const h = !fenced && !fence ? l.match(/^####\s+(.*)$/) : null;
      if (h) parts.push({ head: strip(h[1]).replace(/\s*\[#[^\]]+\]$/, ''), line: i + 1, body: [] });
      else parts[parts.length - 1].body.push(fenced || fence ? '' : l);
    });
  const main = parts[0].body.join('\n');

  const form: FlowForm = { scope: '', goal: '', preconditions: '', primary: '', secondary: '', end: endOf(main), paths: [], variations: [] };
  let found = false;
  for (const t of tables(main))
    for (const r of [t.header, ...t.rows]) {
      const key = r.length === 2 && FIELDS.find(([, re]) => re.test(strip(r[0])))?.[0];
      if (key) {
        (form[key] as string) = r[1].trim();
        found = true;
      }
    }
  for (const p of parts.slice(1)) {
    const body = p.body.join('\n');
    const m = p.head.match(/^(alternative|alternate|exception)\s+((\d+)[a-z])\s*(?:·\s*)?(.*)$/i);
    if (m)
      form.paths.push({
        id: m[2].toLowerCase(),
        kind: /^exc/i.test(m[1]) ? 'exception' : 'alternate',
        step: m[3],
        name: m[4].trim(),
        steps: stepsOf(body),
        end: endOf(body),
        line: p.line,
      });
    else if (/^variations$/i.test(p.head))
      form.variations = p.body.filter((l) => /^\s*[-*]\s+/.test(l)).map((l) => l.replace(/^\s*[-*]\s+/, '').trim());
    else continue;
    found = true;
  }
  return found ? form : null;
}

/** How a scenario ends, in words. */
export const endText = (e: FormEnd | null): string =>
  !e ? '' : e.how === 'returns' ? `Step ${e.step}${e.text ? `: ${e.text}` : ''}` : e.text || `Ends in ${e.how}`;

/** The text of the flow whose heading is at `line` (from 1), to the next heading of its level or above. */
export function flowText(lines: string[], line: number): string {
  let fenced = false,
    end = line;
  for (; end < lines.length; end++) {
    if (/^\s*```/.test(lines[end])) fenced = !fenced;
    if (!fenced && /^#{1,3}\s/.test(lines[end])) break;
  }
  return lines.slice(line - 1, end).join('\n');
}
