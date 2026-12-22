// The IDs of a spec: what counts as one, where each is defined and where it is cited, and a table's
// rows keyed by their header. The model and every view read them.
import type { Doc, DocTable, Text } from '../markdown.js';
import { clean } from '../markdown.js';
import type { ViewSources } from './sources.js';
import type { HistoryLine, Spec, SpecDocument } from './spec.js';

/**
 * A table row as an object keyed by the header's text in lower case, with its line. A column's cell
 * is a string; `any` only because TypeScript cannot give `line` a number beside a string index.
 */
export interface Row {
  line: number;
  [column: string]: any;
}

/** Where an ID is defined. */
export interface Definition {
  path: string;
  line: number;
  label: string;
  anchor: string | null;
}
/** Where an ID is cited. */
export interface Citation {
  id: string;
  path: string;
  line: number;
}
export interface IdIndex {
  defined: Map<string, Definition>;
  cited: Citation[];
}

/** The kinds of IDs a spec defines (artifacts.md). An `AC` hangs from its requirement: `FR-VEW-01.AC1`. */
export const ID = /\b(?:N?FR-[A-Z]{2,6}-\d+(?:\.AC\d+)?|(?:BIZ|MKT|MKG|ENT|RULE|ARCH|DEC|ADR|Q|DEV|CHG|DLT|OBJ|PRC|BUC|SEC|INT|EVT|US|RSK)-\d+)\b/g;
const ONE_ID = new RegExp(`^${ID.source}$`);
export const isId = (s: Text): boolean => ONE_ID.test(s || '');
// An ID with a reference's prefix (`openpedd:ENT-20`) is that reference's, never this spec's (FR-VEW-11).
const PREFIXED = new RegExp(`\\b[a-z][a-z0-9-]*:(?:${ID.source})`, 'g');
export const idsIn = (s: Text): string[] => [...new Set((s || '').replace(PREFIXED, ' ').match(ID) || [])];

/** The family of an ID, as a node's `type`: `FR-VEW-01` → `fr`, `FR-VEW-01.AC1` → `ac`, `DEC-29` → `dec`. */
export const familyOf = (id: string): string => (/\.AC\d+$/.test(id) ? 'ac' : id.match(/^(N?FR|[A-Z]+)-/)![1].toLowerCase());

/** `ENT-01 · Product`: an ID and its name, on a title or a heading. */
const NAMED = /^([A-Z][\w.-]*)\s+·\s(.*)$/;

/** IDs written as rows of a table rather than as a heading: requirements, criteria, questions, processes, business use cases, providers, events, user stories. */
const ROW_FAMILIES = new Set(['obj', 'fr', 'nfr', 'ac', 'q', 'prc', 'buc', 'int', 'evt', 'us', 'rsk']);

/** A table's rows as objects keyed by the header's text in lower case, with the row's line. */
export const rowsOf = (t: DocTable | null | undefined): Row[] =>
  t ? t.rows.map((r) => ({ ...Object.fromEntries(t.header.map((h, i) => [clean(h).toLowerCase(), r.cells[i] ?? ''])), line: r.line })) : [];

/** The line of the first line of a document matching a pattern, or 1. */
export function lineOf(doc: Doc, re: RegExp): number {
  const i = doc.lines.findIndex((l) => re.test(l));
  return i < 0 ? 1 : i + 1;
}

/**
 * Every ID the spec defines and every ID it cites, with where.
 *
 * Defined: a document whose title or description starts with `ID ·`; a heading `ID · …`; for
 * requirements, criteria, questions, processes, providers and events, a row whose first cell is the ID;
 * a question a decision closes; a change by its folder or its history lines; an ID an `ADDED` delta adds.
 * Cited: any other ID outside code, frontmatter titles and history.
 */
export function idIndex({
  model,
  docs,
  byPath,
  sources = {},
}: {
  model: Spec;
  docs: Doc[];
  byPath: Map<string, SpecDocument>;
  sources?: ViewSources;
}): IdIndex {
  const defined = new Map<string, Definition>();
  const cited: Citation[] = [];
  const define = (id: string, where: Definition) => {
    if (!defined.has(id)) defined.set(id, where);
  };
  for (const doc of docs) {
    const fm = (byPath.get(doc.path)?.frontmatter || {}) as Record<string, string | undefined>;
    const own = [fm.title, fm.description].map((s) => (s || '').match(NAMED)).find((m) => m && isId(m[1]));
    if (own) define(own[1], { path: doc.path, line: 1, label: headingLabel(doc, own[1]) || own[2].trim(), anchor: null });
    for (const h of doc.headings) {
      const m = h.text.replace(/`/g, '').match(NAMED);
      if (m && isId(m[1])) define(m[1], { path: doc.path, line: h.line, label: m[2].trim(), anchor: h.level === 1 ? null : h.anchor });
    }
    for (const t of doc.tables)
      for (const r of t.rows) {
        const first = clean(r.cells[0]);
        if (!isId(first) || !ROW_FAMILIES.has(familyOf(first))) continue;
        // The starting value of an objective cites it: only the table whose first column is `OBJ` defines it.
        if (familyOf(first) === 'obj' && !/^obj$/i.test(clean(t.header[0]))) continue;
        const label = clean(r.cells.find((c, i) => i > 0 && clean(c) && !isId(clean(c))) || first);
        define(first, { path: doc.path, line: r.line, label, anchor: t.section?.anchor ?? null });
      }
    // A decision's `Closes` names the question it answered; a closed question lives on there.
    for (const m of doc.text.matchAll(/\*\*Closes:\*\*\s*([^·\n]*)/g))
      for (const q of idsIn(m[1]))
        define(q, {
          path: doc.path,
          line: lineOf(doc, /\*\*Closes:\*\*/),
          label: `Closed by ${doc.path.split('/').pop()!.replace(/\.md$/, '')}`,
          anchor: null,
        });
  }
  for (const p of model.paths) {
    const m = p.match(/(?:^|\/)changes\/(?:archive\/)?((?:DEV|CHG)-\d+)\//);
    if (m) define(m[1], { path: p.slice(0, m.index! + m[0].length - 1), line: 1, label: m[1], anchor: null });
  }
  for (const h of model.history as HistoryLine[])
    if (h.change && isId(h.change)) define(h.change, { path: `${model.root}/history/history.jsonl`, line: 1, label: h.change, anchor: null });
  for (const b of sources.branches || []) for (const id of b.changes || []) define(id, { path: `${b.name}`, line: 1, label: id, anchor: null });
  for (const doc of docs) {
    if (!/\/deltas\/DLT-\d+/.test(doc.path)) continue;
    const f = deltaFields(doc);
    if (/ADDED/.test(f.op || ''))
      for (const id of idsIn(f.target))
        define(id, { path: doc.path, line: f.line, label: `Added by ${doc.path.split('/').pop()!.replace(/\.md$/, '')}`, anchor: null });
  }
  for (const doc of docs) {
    if (doc.path.includes('/history/')) continue;
    let fenced = false,
      fm = doc.lines[0] === '---';
    doc.lines.forEach((l, i) => {
      if (fm) {
        if (i > 0 && l.trim() === '---') fm = false;
        else if (!/^(title|description):/.test(l)) return;
      }
      if (l.startsWith('```')) {
        fenced = !fenced;
        return;
      }
      if (fenced) return;
      // An ID linked to another spec (`[RULE-01](https://…)`) is defined there, not in this one.
      for (const id of idsIn(l.replace(/\[[^\]]*\]\((?:https?:)[^)]*\)/g, ' '))) cited.push({ id, path: doc.path, line: i + 1 });
    });
  }
  return { defined, cited };
}

function headingLabel(doc: Doc, id: string): string | null {
  const h = doc.headings.find((x) => x.level === 1 && x.text.replace(/`/g, '').startsWith(`${id} ·`));
  return h
    ? h.text
        .replace(/`/g, '')
        .slice(id.length + 3)
        .trim()
    : null;
}

/** A delta's `Field | Value` table, as an object with the table's line. */
export function deltaFields(doc: Doc): Row {
  const t = doc.tables.find((x) => /^field$/i.test(clean(x.header[0])));
  if (!t) return { line: 1 };
  return { ...Object.fromEntries(t.rows.map((r) => [clean(r.cells[0]), r.cells[1] ?? ''])), line: t.line };
}
