// readBusinessMap: the `Business Map` foundation, `foundations/business-map/initial-assessment.md` and
// `processes.md` (DEC-58; how it is drawn is `map`'s business mode). A project from before names them
// `as-is.md` and `to-be.md`, and reads the same: `asIs` is the Initial Assessment, `toBe` the Processes.
//
// Each file is read by its sections, the headings `map` writes:
//
//   initial-assessment.md   ## People · ## Business use cases · ## Processes · ## Tools and spreadsheets · ## Documents
//              ## Rules and regulations · ## Pains · ## Starting values
//   processes.md            ## Processes · ## Modules · ## Order
//
// A process is a row whose first or `ID` column holds `PRC-nn`, or a `### PRC-nn · Name` heading
// under Processes, with its tables. In Processes, its mark (`kept` · `changed` · `taken` · `dropped`) and the
// module that takes it come from the columns of those names, or of a `Field | Value` table. The version that
// a development asked for and nobody built yet goes under the current one: `#### Version 2 · planned · DEV-nnn`.

import type { Heading, Table, Text } from '../markdown.js';
import { frontmatter, headings, stripCode, tables } from '../markdown.js';

/** A table row keyed by its header in snake case: `Confirmed by` → `confirmed_by`. */
export type BusinessRow = Record<string, string>;
/** A table of a process, its header cleaned and its rows keyed. */
export interface ProcessTable {
  header: string[];
  rows: BusinessRow[];
}
/** The next version of a process, approved and not built yet: what it changes, and the development that asks for it. */
export interface PlannedVersion {
  version: number;
  change: string | null;
  fields: BusinessRow;
  tables: ProcessTable[];
}
/** A process of the map: its ID, name, fields and own tables; in Processes, its mark, its module and the version planned next. */
export interface MapProcess {
  id: string;
  name: string;
  fields: BusinessRow;
  tables: ProcessTable[];
  mark?: string | null;
  module?: string | null;
  planned?: PlannedVersion;
}
export interface UseCaseExtend {
  id: string;
  when: string | null;
}
/** A business use case (MKT-16). */
export interface UseCase {
  id: string;
  name: string;
  kind: string | null;
  actors: string[];
  processes: string[];
  includes: string[];
  extends: UseCaseExtend[];
}
interface MapFileBase {
  path: string;
  title: string | null;
  version: string | null;
  updated: string | null;
  status: string | null;
  headings: Heading[];
  processes: MapProcess[];
  missing: string[];
}
/** `initial-assessment.md`, read. `asOf`: the date it describes; `notApplicable`: why there is none, when there is none. */
export interface AsIsFile extends MapFileBase {
  asOf: string | null;
  notApplicable: string | null;
  startingValues: BusinessRow[];
  people: BusinessRow[];
  useCases: BusinessRow[];
  tools: BusinessRow[];
  documents: BusinessRow[];
  rules: BusinessRow[];
  pains: BusinessRow[];
}
/** `processes.md`, read. It lists no business use cases of its own section; `useCases` is read when present. */
export interface ToBeFile extends MapFileBase {
  people: BusinessRow[];
  modules: BusinessRow[];
  order: BusinessRow[];
  useCases?: BusinessRow[];
}
/** A process across the two files. */
export interface BusinessProcess {
  id: string;
  name: string | null;
  asIs: boolean;
  mark: string | null;
  module: string | null;
}
/** The Business Map: what `readBusinessMap` gives. */
export interface BusinessMap {
  asIs: AsIsFile | null;
  toBe: ToBeFile | null;
  processes: BusinessProcess[];
  useCases: UseCase[];
}

export const PROCESS_MARKS = ['kept', 'changed', 'taken', 'dropped'];
/** The files of the map, by today's name and by the one a project from before gave them (DEC-58). */
export const MAP_FILES = { asIs: ['initial-assessment.md', 'as-is.md'], toBe: ['processes.md', 'to-be.md'] };
/** Whether a file of the map has its name from before: what is asked of the new ones is not asked of it. */
export const isOldMapFile = (path: string): boolean => /\/(as-is|to-be)\.md$/.test(path);
const PRC = /\bPRC-\d+\b/;
const BUC = /\bBUC-\d+\b/;
export const USE_CASE_KINDS = ['core', 'supporting', 'management'];
const list = (s: Text): string[] =>
  clean(s)
    .split(/\s*(?:·|,|;|\/)\s*/)
    .filter((x) => x && x !== '—' && x !== '-');

/**
 * The `Extends` cell of a business use case: each base it extends and, after it, the condition,
 * `BUC-01 · when the box is short`, several separated by `;` (MKT-16).
 */
function extendsOf(cell: Text): UseCaseExtend[] {
  return clean(cell)
    .split(/\s*;\s*/)
    .map((part) => {
      const id = part.match(BUC)?.[0];
      if (!id) return null;
      const when = part
        .slice(part.indexOf(id) + id.length)
        .replace(/^[\s·:,-]*/, '')
        .replace(/^when\s+/i, '')
        .trim();
      return { id, when: when || null };
    })
    .filter((x): x is UseCaseExtend => Boolean(x));
}

/**
 * A business use case row: its ID, name, kind, business actors, the processes that realize it, the
 * business use cases it always runs (`Includes`) and those it adds to on a condition (`Extends`) (MKT-16).
 */
function useCaseOf(r: BusinessRow): UseCase | null {
  const id = (r.buc || r.id || '').match(BUC)?.[0];
  if (!id) return null;
  const raw = (r.kind || '').toLowerCase();
  return {
    id,
    name: r.business_use_case || r.name || id,
    kind: USE_CASE_KINDS.find((k) => raw.includes(k)) ?? null,
    actors: list(r.business_actor || r.business_actors || r.actor || ''),
    processes: (r.processes || '').match(/\bPRC-\d+\b/g) ?? [],
    includes: [...new Set((r.includes || '').match(/\bBUC-\d+\b/g) ?? [])].filter((x) => x !== id),
    extends: extendsOf(r.extends || '').filter((x) => x.id !== id),
  };
}

const SECTIONS: Record<'asIs' | 'toBe', Record<string, string>> = {
  asIs: {
    people: 'People',
    useCases: 'Business use cases',
    processes: 'Processes',
    tools: 'Tools and spreadsheets',
    documents: 'Documents',
    rules: 'Rules and regulations',
    pains: 'Pains',
    startingValues: 'Starting values',
  },
  toBe: { people: 'People', processes: 'Processes', modules: 'Modules', order: 'Order' },
};

/** A cell without its code ticks and bold, trimmed. */
const clean = (s: Text): string => (s ?? '').replace(/`/g, '').replace(/\*\*/g, '').trim();
const keyOf = (h: string): string =>
  clean(h)
    .toLowerCase()
    .replace(/[^\p{L}\p{N}]+/gu, '_')
    .replace(/^_|_$/g, '');

/** A table's rows as objects keyed by the header, in snake case: `Confirmed by` → `confirmed_by`. */
const rowsOf = (t: Table): BusinessRow[] => t.rows.map((r) => Object.fromEntries(t.header.map((h, i) => [keyOf(h), clean(r[i])])));

/** The text under each heading of `level`, keyed by the heading's text. */
function sectionsAt(text: Text, level: number): Record<string, string> {
  const out: Record<string, string[]> = {};
  const lines = stripCode(text).split('\n');
  let at: string | null = null;
  for (const l of lines) {
    const m = l.match(/^(#+)\s+(.*)$/);
    if (m && m[1].length <= level) at = m[1].length === level ? m[2].replace(/\s*\[#[^\]]+\]\s*$/, '').trim() : null;
    if (at === null) continue;
    if (m && m[1].length === level) {
      out[at] = [];
      continue;
    }
    out[at].push(l);
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, v.join('\n').trim()]));
}

/** The fields of a `Field | Value` table, as an object. */
function fieldsOf(md: string): BusinessRow {
  const t = tables(md).find((x) => x.header.length === 2 && /^field$/i.test(clean(x.header[0])));
  return t ? Object.fromEntries(t.rows.map((r) => [keyOf(r[0]), clean(r[1])])) : {};
}

const PLANNED = /^####\s+Version\s+(\d+)\s*·\s*planned\b(.*)$/im;
const ownTables = (text: string): ProcessTable[] =>
  tables(text)
    .filter((x) => !(x.header.length === 2 && /^field$/i.test(clean(x.header[0]))))
    .map((t) => ({ header: t.header.map(clean), rows: rowsOf(t) }));

/** The planned version under a process's heading, apart from the text of the current one. */
function splitPlanned(text: string): { now: string; planned: PlannedVersion | null } {
  const m = text.match(PLANNED);
  if (!m) return { now: text, planned: null };
  const from = m.index!,
    rest = text.slice(from + m[0].length),
    end = rest.search(/^####\s/m);
  const body = end < 0 ? rest : rest.slice(0, end);
  return {
    now: text.slice(0, from) + (end < 0 ? '' : rest.slice(end)),
    planned: { version: Number(m[1]), change: m[2].match(/\b(?:DEV|CHG)-\d+\b/)?.[0] ?? null, fields: fieldsOf(body), tables: ownTables(body) },
  };
}

/** The processes under a Processes section: table rows with a `PRC` ID, then `### PRC-nn` headings. */
function processesOf(md: string): MapProcess[] {
  const out: MapProcess[] = [];
  for (const t of tables(md.split(/^###\s/m)[0])) {
    const idCol = Math.max(
      0,
      t.header.findIndex((h) => /^id$/i.test(clean(h))),
    );
    const rows = rowsOf(t);
    t.rows.forEach((r, i) => {
      const id = clean(r[idCol]).match(PRC)?.[0];
      if (!id) return;
      const fields = rows[i];
      out.push({
        id,
        name:
          fields.name ||
          fields.process ||
          clean(r[idCol])
            .replace(PRC, '')
            .replace(/^\s*[·:-]\s*/, ''),
        fields,
        tables: [],
      });
    });
  }
  for (const [heading, whole] of Object.entries(sectionsAt(md, 3))) {
    const id = heading.match(PRC)?.[0];
    if (!id) continue;
    const { now, planned } = splitPlanned(whole);
    out.push({
      id,
      name: clean(heading.replace(PRC, '').replace(/^\s*[·:-]\s*/, '')),
      fields: fieldsOf(now),
      tables: ownTables(now),
      ...(planned ? { planned } : {}),
    });
  }
  return out;
}

/** A to-be process with its mark and its module, read from its fields. */
function marked(p: MapProcess): MapProcess {
  const f = p.fields;
  const raw = (f.mark || f.status || f.change || '').toLowerCase();
  const mark = PROCESS_MARKS.find((m) => raw.split(/[^a-z]+/).includes(m)) ?? null;
  return { ...p, mark, module: f.module || f.taken_by || null };
}

/** One file of the map: its frontmatter, its sections as tables of rows, and its processes. */
function readFile(path: string, text: string, kind: 'asIs'): AsIsFile;
function readFile(path: string, text: string, kind: 'toBe'): ToBeFile;
function readFile(path: string, text: string, kind: 'asIs' | 'toBe'): AsIsFile | ToBeFile {
  const fm = frontmatter(text) as Record<string, string | undefined>;
  const bySection = sectionsAt(text, 2);
  const file: Record<string, any> = {
    path,
    title: fm.title || null,
    version: fm.version || null,
    updated: fm.updated || null,
    status: fm.status || null,
    headings: headings(text),
  };
  for (const [key, heading] of Object.entries(SECTIONS[kind])) {
    const md = bySection[heading];
    if (key === 'processes') {
      file.processes = md == null ? [] : processesOf(md);
      continue;
    }
    file[key] = md == null ? [] : tables(md).flatMap(rowsOf);
  }
  if (kind === 'asIs') {
    file.asOf = fm.as_of || null;
    const no = stripCode(text).match(/^\*\*Not applicable[.:]?\*\*:?[ \t]*(.*)$/im);
    file.notApplicable = no ? clean(no[1]) : null;
  }
  if (kind === 'toBe') {
    file.processes = file.processes.map(marked);
    // The order may be a list instead of a table.
    if (!file.order.length && bySection.Order)
      file.order = bySection.Order.split('\n')
        .map((l) => l.match(/^\s*(?:\d+\.|[-*])\s+(.*)$/)?.[1])
        .filter(Boolean)
        .map((step, i) => ({ position: String(i + 1), step: clean(step) }));
  }
  // People, in Processes, is of a project from before: today the roles have one table of their own. The starting values are of today.
  const asked = (key: string) => (isOldMapFile(path) ? key !== 'startingValues' : kind === 'asIs' || key !== 'people');
  file.missing = Object.entries(SECTIONS[kind])
    .filter(([key, h]) => asked(key) && !(h in bySection))
    .map(([, h]) => h);
  return file as AsIsFile | ToBeFile;
}

/**
 * The Business Map of a spec, or null when it has none.
 *
 * @param files  path → text, as a Map.
 * @param prefix the spec's folder with its slash: `spec/`.
 */
export function readBusinessMap(files: Map<string, string>, prefix: string = 'spec/'): BusinessMap | null {
  const dir = `${prefix}foundations/business-map/`;
  const pathOf = (names: string[]) => names.map((n) => dir + n).find((p) => files.get(p) != null) ?? null;
  const asIsPath = pathOf(MAP_FILES.asIs),
    toBePath = pathOf(MAP_FILES.toBe);
  if (!asIsPath && !toBePath) return null;
  const map = {
    asIs: asIsPath ? readFile(asIsPath, files.get(asIsPath)!, 'asIs') : null,
    toBe: toBePath ? readFile(toBePath, files.get(toBePath)!, 'toBe') : null,
  } as BusinessMap;
  // Each as-is process with what the to-be does with it; a to-be process unknown to the as-is is kept too.
  const ids = [...new Set([...(map.asIs?.processes ?? []), ...(map.toBe?.processes ?? [])].map((p) => p.id))];
  map.processes = ids.map((id) => {
    const was = map.asIs?.processes.find((p) => p.id === id) ?? null;
    const will = map.toBe?.processes.find((p) => p.id === id) ?? null;
    return { id, name: was?.name || will?.name || null, asIs: !!was, mark: will?.mark ?? null, module: will?.module ?? null };
  });
  // The business use cases, from the as-is; the to-be keeps them, and may list its own (map, business mode).
  const ucRows = [...(map.asIs?.useCases ?? []), ...(map.toBe?.useCases ?? [])].map(useCaseOf).filter((u): u is UseCase => Boolean(u));
  map.useCases = [...new Map(ucRows.map((u) => [u.id, u])).values()];
  // «include» from the processes too: a step that names a process of another business use case runs
  // it, so the business use case of the step includes that one (MKT-16). Only when each process is of
  // one business use case alone: a process several hold, such as the accounts, says nothing about which
  // includes which, and every pair of them would be drawn.
  const ucOf = (prc: string) => map.useCases.filter((u) => u.processes.includes(prc));
  for (const p of map.asIs?.processes ?? [])
    for (const t of p.tables)
      for (const row of t.rows) {
        for (const named of (row.does || '').match(/\bPRC-\d+\b/g) ?? []) {
          if (named === p.id) continue;
          const [from, ...more] = ucOf(p.id),
            [to, ...others] = ucOf(named);
          if (!from || !to || more.length || others.length || to.id === from.id || from.includes.includes(to.id)) continue;
          from.includes.push(to.id);
        }
      }
  return map;
}
