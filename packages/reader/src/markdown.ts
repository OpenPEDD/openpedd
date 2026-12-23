// How a spec's Markdown is read: frontmatter, headings, sections and tables.
// Every function takes text and returns plain data; nothing here touches a disk.

const FENCE = /```[\s\S]*?```/g;

/** Text that may be missing: a file not found reads as empty. */
export type Text = string | null | undefined;

/** A Markdown table: its header cells and each row's cells. */
export interface Table {
  header: string[];
  rows: string[][];
}

/** A heading outside code. */
export interface Heading {
  level: number;
  text: string;
  anchor: string;
  explicit: string | null;
  line: number;
}

/** A heading of a document read with its lines. */
export interface DocHeading {
  level: number;
  text: string;
  anchor: string;
  line: number;
}
/** A table row with its line in the file. */
export interface DocRow {
  cells: string[];
  line: number;
}
/** A table with the heading it sits under and its line. */
export interface DocTable {
  section: DocHeading | null;
  header: string[];
  rows: DocRow[];
  line: number;
}
/** A document read with its lines: what `readDoc` gives. */
export interface Doc {
  path: string;
  text: string;
  lines: string[];
  headings: DocHeading[];
  tables: DocTable[];
}
/** A frontmatter value: a string, a list, or a block of `key: value` lines. */
export type FrontmatterValue = string | FrontmatterValue[] | { [key: string]: FrontmatterValue };
export type FrontmatterData = Record<string, FrontmatterValue>;
export interface FrontmatterProblem {
  line: number;
  message: string;
}

/** Drops fenced code blocks, so a heading or a table inside one is not read. */
export const stripCode = (md: Text): string => (md || '').replace(FENCE, '');

/** A heading in two: its words, and the anchor written at its end. Read from the end, so a long line stays cheap. */
const splitAnchor = (heading: string): { words: string; anchor?: string } => {
  const s = heading.trimEnd();
  const at = s.endsWith(']') ? s.lastIndexOf('[#') : -1;
  const anchor = at < 0 ? '' : s.slice(at + 2, -1);
  return anchor && !anchor.includes(']') ? { words: s.slice(0, at), anchor } : { words: heading };
};

/** A heading's text without its explicit anchor: `## The file [#the-file]` → `The file`. */
export const headingText = (line: string): string => splitAnchor(line.replace(/^#+\s/, '')).words.trim();

/** The slug GitHub gives a heading, the anchor when it names none. */
export const slug = (heading: string): string =>
  splitAnchor(heading)
    .words.toLowerCase()
    .replace(/[`*_]/g, '')
    .replace(/[^\p{L}\p{N}\s-]/gu, '')
    .trim()
    .replace(/\s+/g, '-');

/** The body of a heading (any level), up to the next heading of the same or higher level. `null` when absent. */
export function section(text: Text, heading: string): string | null {
  const lines = (text || '').split('\n');
  const start = lines.findIndex((l) => /^#+\s/.test(l) && headingText(l) === heading);
  if (start < 0) return null;
  const level = lines[start].match(/^#+/)![0].length;
  const out: string[] = [];
  let fenced = false;
  for (const l of lines.slice(start + 1)) {
    if (l.startsWith('```')) fenced = !fenced;
    const m = !fenced && l.match(/^(#+)\s/);
    if (m && m[1].length <= level) break;
    out.push(l);
  }
  return out.join('\n').trim();
}

/** Every heading outside code, as { level, text, anchor, explicit, line }. */
export function headings(text: Text): Heading[] {
  const out: Heading[] = [];
  let fenced = false;
  (text || '').split('\n').forEach((l, line) => {
    if (l.startsWith('```')) fenced = !fenced;
    if (fenced) return;
    const m = l.match(/^(#+)\s+(.*)$/);
    if (!m) return;
    const explicit = m[2].match(/\[#([^\]]+)\]\s*$/)?.[1] ?? null;
    out.push({ level: m[1].length, text: headingText(l), anchor: explicit || slug(m[2]), explicit, line: line + 1 });
  });
  return out;
}

/** A table row split on its unescaped pipes, with `\|` read back as `|`. */
export const splitRow = (line: string): string[] =>
  line
    .trim()
    .replace(/^\|/, '')
    .replace(/(?<!\\)\|$/, '')
    .split(/(?<!\\)\|/)
    .map((c) => c.trim().replace(/\\\|/g, '|'));

/** Every table in a piece of Markdown, as { header, rows } with rows as arrays of cells. */
export function tables(md: Text): Table[] {
  const out: Table[] = [];
  const lines = stripCode(md).split('\n');
  for (let i = 0; i < lines.length; i++) {
    if (!lines[i].startsWith('|') || !/^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim())) continue;
    const header = splitRow(lines[i]);
    const rows: string[][] = [];
    let j = i + 2;
    for (; j < lines.length && lines[j].startsWith('|'); j++) rows.push(splitRow(lines[j]));
    out.push({ header, rows });
    i = j;
  }
  return out;
}

/** The first table whose header has a column containing each of `cols`. */
export const tableWith = (md: Text, ...cols: string[]): Table | undefined =>
  tables(md).find((t) => cols.every((c) => t.header.some((h) => h.includes(c))));

/** The lines of a piece of Markdown that are not table rows. */
export const prose = (md: Text): string =>
  (md || '')
    .split('\n')
    .filter((l) => !l.startsWith('|'))
    .join('\n')
    .trim();

/** Every `code span` in a string. */
export const code = (s: Text): string[] => [...(s || '').matchAll(/`([^`]+)`/g)].map((m) => m[1]);

const scalar = (v: string): FrontmatterValue => {
  const quoted = v.trim().match(/^(["'])(.*?)\1\s*(#.*)?$/);
  if (quoted) return quoted[2];
  const s = v.replace(/\s+#.*$/, '').trim();
  if (/^\[.*\]$/.test(s))
    return s
      .slice(1, -1)
      .split(',')
      .map((x) => scalar(x))
      .filter((x) => x !== '');
  return s;
};

/**
 * The frontmatter between the first two `---` lines, with what is wrong in it.
 *
 * A flat key gives a string with its quotes and trailing comment dropped; an indented block gives an
 * object (`key: value` lines) or a list (`- item`). `present` is false when the text has no
 * frontmatter at all. Each problem is { line, message }, `line` counted in the whole text; a line that
 * cannot be read is reported and skipped, never guessed.
 */
export function parseFrontmatter(text: Text): { present: boolean; data: FrontmatterData; problems: FrontmatterProblem[] } {
  const src = text || '';
  const data: Record<string, FrontmatterValue | null> = {};
  const problems: FrontmatterProblem[] = [];
  const lines = src.split('\n');
  const first = lines.findIndex((l) => l.trim() !== '');
  if (first < 0 || lines[first].trim() !== '---') return { present: false, data: data as FrontmatterData, problems };
  if (first > 0 || lines[0] !== '---') problems.push({ line: first + 1, message: 'the frontmatter must open with `---` on the first line' });
  const close = lines.findIndex((l, i) => i > first && l.trim() === '---');
  if (close < 0) {
    problems.push({ line: first + 1, message: 'the frontmatter is not closed: no second `---` line' });
    return { present: true, data: data as FrontmatterData, problems };
  }
  const seen = new Set<string>();
  let key: string | null = null,
    nested = false;
  for (let i = first + 1; i < close; i++) {
    const l = lines[i],
      line = i + 1;
    if (l.trim() === '' || /^\s*#/.test(l)) continue;
    const top = l.match(/^([\w-]+):(?:\s+(.*)|\s*)$/);
    if (top) {
      key = top[1];
      if (seen.has(key)) problems.push({ line, message: `\`${key}\` is set twice` });
      seen.add(key);
      const raw = top[2] ?? '';
      const quote = unclosedQuote(raw);
      if (quote) problems.push({ line, message: `\`${key}\`: ${quote}` });
      nested = raw.replace(/\s+#.*$/, '').trim() === '';
      data[key] = nested ? null : scalar(raw);
      continue;
    }
    if (/^\s+\S/.test(l) && key && nested) {
      const item = l.match(/^\s+-\s+(.*)$/);
      const sub = l.match(/^\s+([\w-]+):\s*(.*)$/);
      const was = data[key];
      if (item && !(was && typeof was === 'object' && !Array.isArray(was))) {
        data[key] = [...((was as FrontmatterValue[] | null) || []), scalar(item[1])];
        continue;
      }
      if (sub && !Array.isArray(was)) {
        data[key] = { ...((was as Record<string, FrontmatterValue> | null) || {}), [sub[1]]: scalar(sub[2]) };
        continue;
      }
      problems.push({ line, message: `\`${key}\` mixes a list and \`key: value\` lines` });
      continue;
    }
    problems.push({
      line,
      message: /^\s/.test(l) ? `an indented line with no key above it to belong to: \`${l.trim()}\`` : `not \`key: value\`: \`${l.trim()}\``,
    });
  }
  for (const k of Object.keys(data)) if (data[k] === null) data[k] = '';
  return { present: true, data: data as FrontmatterData, problems };
}

/** What is wrong with a value's quotes, or null. */
function unclosedQuote(raw: string): string | null {
  const s = raw.trim();
  const q = s[0];
  if (q !== '"' && q !== "'") return null;
  const end = s.indexOf(q, 1);
  if (end < 0) return `the ${q === '"' ? 'double' : 'single'} quote is not closed`;
  if (!/^\s*(#.*)?$/.test(s.slice(end + 1))) return `text after the closing quote: \`${s.slice(end + 1).trim()}\``;
  return null;
}

/** The frontmatter's data, read the same way as `parseFrontmatter`; its problems are dropped. */
export const frontmatter = (text: Text): FrontmatterData => parseFrontmatter(text).data;

/** The text after the frontmatter. */
export const body = (text: Text): string => (text || '').replace(/^---\n[\s\S]*?\n---\n?/, '');

/** A cell as text: code ticks, bold and links dropped. */
export const clean = (s: Text): string =>
  (s ?? '')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/`/g, '')
    .replace(/\*\*/g, '')
    .trim();

/**
 * A document read with its lines: every heading and every table outside code, each table under the
 * heading it sits in, each row with its line (1-based, in the whole file).
 */
export function readDoc(path: string, text: Text): Doc {
  const lines = (text || '').split('\n');
  const headings: DocHeading[] = [],
    tables: DocTable[] = [];
  let fenced = false,
    frontmatter = lines[0] === '---',
    under: DocHeading | null = null;
  for (let i = 0; i < lines.length; i++) {
    const l = lines[i];
    if (frontmatter) {
      if (i > 0 && l.trim() === '---') frontmatter = false;
      continue;
    }
    if (l.startsWith('```')) {
      fenced = !fenced;
      continue;
    }
    if (fenced) continue;
    const h = l.match(/^(#+)\s(.*)$/);
    if (h) {
      const said = h[2].trim();
      const explicit = splitAnchor(said).anchor;
      under = { level: h[1].length, text: headingText(l), anchor: explicit || slug(said), line: i + 1 };
      headings.push(under);
      continue;
    }
    if (!l.startsWith('|') || !/^\|[\s:|-]+\|$/.test((lines[i + 1] || '').trim())) continue;
    const t: DocTable = { section: under, header: splitRow(l), rows: [], line: i + 1 };
    let j = i + 2;
    for (; j < lines.length && lines[j].startsWith('|'); j++) t.rows.push({ cells: splitRow(lines[j]), line: j + 1 });
    tables.push(t);
    i = j - 1;
  }
  return { path, text: text || '', lines, headings, tables };
}

/** The column of a header matching a pattern, or -1. */
export const colOf = (header: string[], re: RegExp): number => header.findIndex((h) => re.test(clean(h)));

/** The first table under a heading (any level) named `name`, or whose header has every one of `cols`. */
export function tableUnder(doc: Doc, name: string, cols: string[] = []): DocTable | null {
  const has = (t: DocTable) => cols.every((c) => t.header.some((h) => clean(h).toLowerCase() === c.toLowerCase()));
  return doc.tables.find((t) => t.section && t.section.text === name && has(t)) ?? (cols.length ? doc.tables.find(has) : null) ?? null;
}

/** The tables inside a heading's section: under it or under any heading below it, up to the next heading of its level or higher. */
export function sectionTables(doc: Doc, heading: DocHeading): DocTable[] {
  const end = doc.headings.find((h) => h.line > heading.line && h.level <= heading.level)?.line ?? Infinity;
  return doc.tables.filter((t) => t.line > heading.line && t.line < end);
}
