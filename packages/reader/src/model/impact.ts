// readImpact: what a development changed in the definition, and what is left to review for it (ARCH-35).
//
// An element is one thing an item holds: a rule, an entity, a requirement, a role, a term. It is read from two
// readings of the spec, the base and the branch, and compared by its text. An element is left to review when it
// uses one that changed, its item is derived from the other's, and it was neither changed too nor said to have no
// impact. That stops the propagation: only what did change goes on.
import type { Doc, DocTable } from '../markdown.js';
import { clean, colOf, tableUnder } from '../markdown.js';
import type { DefiningStage } from './derivations.js';
import { DERIVATIONS, reaches, stageOf } from './derivations.js';
import { idsIn } from './ids.js';
import { ITEMS } from './items.js';
import type { Prep } from './prep.js';
import { prep } from './prep.js';
import type { Spec } from './spec.js';

/** One thing an item holds. `key` is its ID, or `item:name` when it has none. */
export interface SpecElement {
  key: string;
  item: string;
  name: string;
  path: string;
  line: number;
  text: string;
}
export type ChangeKind = 'added' | 'changed' | 'removed';
export interface ElementChange extends SpecElement {
  kind: ChangeKind;
}
/** An element nobody has looked at since something it uses changed. */
export interface ToReview extends SpecElement {
  because: string[];
}
/** `in the code`: something it is derived from changed, and the spec holds none of it to compare. */
export type ItemState = 'updated' | 'to review' | 'in the code' | 'no impact';
export interface ItemImpact {
  key: string;
  name: string;
  stage: DefiningStage;
  state: ItemState;
}
/** A row of a definition's `## No impact` table: what changed, where it was looked at, and why nothing follows. */
export interface NoImpact {
  changed: string;
  in: string;
  reason: string;
}
export interface Impact {
  changed: ElementChange[];
  toReview: ToReview[];
  items: ItemImpact[];
  /** The first item that changed, in the order of the derivations; null when none did. */
  entry: string | null;
  /** The kind of development it reads as; a person may say another. */
  type: DevelopmentType;
  /** The stages with something to do, in order. */
  stages: string[];
  /** `No impact` rows with no reason, or that name nothing that changed. */
  notes: string[];
}

export type DevelopmentGroup = 'New' | 'Modification' | 'Correction' | 'Maintenance' | 'Request';
export interface DevelopmentType {
  key: string;
  name: string;
  group: DevelopmentGroup;
  track: 'full' | 'fix' | 'chore' | null;
  /** The items it enters through; none when nothing written changes, or when a person says it. */
  entry: string[];
}
type Kind = [key: string, name: string, group: DevelopmentGroup, track: DevelopmentType['track'], entry: string[]];

/** The kinds of development (ARCH-35). The first eight that have an entry are read; the rest, a person says. */
export const DEVELOPMENT_TYPES: DevelopmentType[] = (
  [
    ['initialization', 'Initialization', 'New', 'full', []],
    ['construction', 'Construction', 'New', 'full', []],
    ['business-change', 'Business Change', 'Modification', 'full', ['goal', 'roles', 'processes', 'glossary', 'rules']],
    ['module-change', 'Module Change', 'Modification', 'full', ['modules']],
    ['functional-change', 'Functional Change', 'Modification', 'full', ['entities', 'use-cases', 'screens-and-navigation', 'prd']],
    ['quality-requirement', 'Quality Requirement', 'Modification', 'full', ['general-requirements']],
    ['design-change', 'Design Change', 'Modification', 'full', ['brand', 'design-system']],
    ['access-change', 'Access Change', 'Modification', 'full', ['permissions', 'authentication']],
    ['integration-change', 'Integration Change', 'Modification', 'full', ['integrations']],
    ['infrastructure-change', 'Infrastructure Change', 'Modification', 'full', ['system', 'environments', 'data']],
    ['retirement', 'Retirement', 'Modification', 'full', []],
    ['regularization', 'Regularization', 'Modification', 'full', []],
    ['correction', 'Correction', 'Correction', 'fix', []],
    ['technical-maintenance', 'Technical Maintenance', 'Maintenance', 'chore', []],
    ['service-request', 'Service Request', 'Request', null, []],
  ] as Kind[]
).map(([key, name, group, track, entry]) => ({ key, name, group, track, entry }));
const typeNamed = (key: string) => DEVELOPMENT_TYPES.find((t) => t.key === key)!;

/** What is seen: the design runs when one of these changes. */
const SEEN = new Set(['brand', 'design-system', 'screens-and-navigation']);

/** The items in the order something changing in them is looked for: that of the first derivation that completes each. */
const ORDER = [...new Set(DERIVATIONS.map((d) => d.completes))];

const squash = (s: string): string => s.replace(/\s+/g, ' ').trim();
/** A table's row with its cells apart from its padding: aligning a table changes no element. */
const rowText = (cells: string[]): string => cells.map(squash).join(' | ');

const FAMILY: [RegExp, string][] = [
  [/^(BIZ|OBJ)-/, 'goal'],
  [/^(PRC|BUC)-/, 'processes'],
  [/^RULE-/, 'rules'],
  [/^ENT-/, 'entities'],
  [/^INT-/, 'integrations'],
  [/^SEC-/, 'authentication'],
  [/^(ARCH|ADR)-/, 'system'],
];

/** Every element of a spec, by key. */
export function readElements(model: Spec): Map<string, SpecElement> {
  const c = prep(model);
  const f = `${c.root}/foundations`;
  const out = new Map<string, SpecElement>();
  const add = (e: SpecElement) => {
    if (e.name && !out.has(e.key)) out.set(e.key, e);
  };
  const bodyOf = (d: Doc, from = 0, to = d.lines.length) => squash(d.lines.slice(from, to).join('\n'));
  /** The first line of a document that is not its frontmatter: a new version or date changes no element. */
  const start = (d: Doc) => (d.lines[0] === '---' ? d.lines.indexOf('---', 1) + 1 : 0);
  /** From a heading to the next of its level or higher. */
  const sectionAt = (d: Doc, line: number) => {
    const h = d.headings.find((x) => x.line === line);
    const end = h && d.headings.find((x) => x.line > line && x.level <= h.level);
    return bodyOf(d, line - 1, end ? end.line - 1 : undefined);
  };
  const taken = new Map<string, Set<number>>();
  const rows = (item: string, d: Doc | null | undefined, ts: (DocTable | null | undefined)[]) => {
    for (const t of ts)
      for (const r of t?.rows ?? []) {
        const name = clean(r.cells[0]);
        add({ key: `${item}:${name.toLowerCase()}`, item, name, path: d!.path, line: r.line, text: rowText(r.cells) });
      }
  };
  const sections = (item: string, d: Doc | null | undefined) => {
    for (const h of d?.headings ?? []) {
      if (h.level !== 2) continue;
      const name = clean(h.text);
      add({ key: `${item}:${name.toLowerCase()}`, item, name, path: d!.path, line: h.line, text: sectionAt(d!, h.line) });
    }
  };

  // Those with an ID.
  for (const [id, at] of c.ids.defined) {
    if (/\.AC\d+$/.test(id) || at.path.includes('/changes/')) continue;
    const prd = /^N?FR-/.test(id);
    const item = prd ? (at.path.startsWith(`${c.root}/modules/`) ? 'prd' : 'general-requirements') : FAMILY.find(([re]) => re.test(id))?.[1];
    const d = c.docOf.get(at.path);
    if (!item || !d) continue;
    const row = d.tables.flatMap((t) => t.rows).find((r) => r.line === at.line);
    const heading = d.headings.find((h) => h.line === at.line);
    let text = row ? rowText(row.cells) : heading && heading.level > 1 ? sectionAt(d, at.line) : bodyOf(d, start(d));
    if (row && prd) {
      // A requirement is its row and its criteria.
      const lines = taken.get(d.path) ?? taken.set(d.path, new Set()).get(d.path)!;
      lines.add(row.line);
      for (const t of d.tables)
        for (const r of t.rows) {
          const first = clean(r.cells[0]);
          if (first !== id && first.startsWith(`${id}.`)) {
            text += ` | ${rowText(r.cells)}`;
            lines.add(r.line);
          }
        }
    }
    add({ key: id, item, name: at.label, path: at.path, line: at.line, text });
  }
  // What a PRD says outside its requirements: its frame and its flows.
  for (const p of model.prds) {
    const d = c.docOf.get(p.path);
    if (!d) continue;
    const mine = taken.get(p.path) ?? new Set();
    const rest = d.lines.filter((_, i) => i >= start(d) && !mine.has(i + 1)).join('\n');
    const name = p.path
      .replace(`${c.root}/modules/`, '')
      .replace(/\.md$/, '')
      .replace(/\/prd$/, '');
    add({ key: `prd:${name}`, item: 'prd', name, path: p.path, line: 1, text: squash(rest) });
  }
  // Those with none: a row or a section of the document its item lives in.
  const access = c.foundation('Roles & Permissions');
  rows(
    'roles',
    access,
    (access?.tables ?? []).filter((t) => /^role$/i.test(clean(t.header[0]))),
  );
  rows('permissions', access, [
    ...(access?.tables ?? []).filter((t) => /^action$/i.test(clean(t.header[0]))),
    access ? tableUnder(access, 'Permissions') : null,
  ]);
  const glossary = c.docOf.get(`${f}/glossary.md`);
  rows(
    'glossary',
    glossary,
    (glossary?.tables ?? []).filter((t) => colOf(t.header, /^old name$/i) < 0),
  );
  const index = c.docOf.get(`${c.root}/modules/README.md`);
  rows(
    'modules',
    index,
    (index?.tables ?? []).filter((t) => /^module$/i.test(clean(t.header[0]))),
  );
  const map = c.docOf.get(`${f}/architecture/screen-map.md`);
  rows('screens-and-navigation', map, [map ? tableUnder(map, 'Screens') : null]);
  const cases = c.docOf.get(`${f}/use-cases.md`);
  for (const t of cases?.tables ?? [])
    for (const r of t.rows) {
      const id = clean(r.cells[0]).match(/\bUC-\d+\b/)?.[0];
      if (id) add({ key: id, item: 'use-cases', name: clean(r.cells[1]) || id, path: cases!.path, line: r.line, text: rowText(r.cells) });
    }
  const system = c.foundation('Brand System');
  sections('design-system', system);
  for (const d of c.docs.filter((x) => x.path.startsWith(`${f}/brand/`) && x !== system && !/\/README\.md$/.test(x.path))) sections('brand', d);
  sections('environments', c.foundation('Delivery Pipeline'));
  const policy = c.foundation('Security Policy');
  const kept = (policy?.tables ?? []).filter((t) => /^table$/i.test(clean(t.header[0])));
  rows('data', policy, kept);
  for (const h of policy?.headings ?? [])
    if (h.level === 2 && !kept.some((t) => t.section?.line === h.line)) {
      const name = clean(h.text);
      add({
        key: `authentication:${name.toLowerCase()}`,
        item: 'authentication',
        name,
        path: policy!.path,
        line: h.line,
        text: sectionAt(policy!, h.line),
      });
    }
  return out;
}

/** What changed between two readings: the elements added, changed and removed, in the order of their items. */
export function changesBetween(base: Spec, now: Spec): ElementChange[] {
  const was = readElements(base),
    is = readElements(now);
  const out: ElementChange[] = [];
  for (const [k, e] of is) {
    const b = was.get(k);
    if (!b) out.push({ ...e, kind: 'added' });
    else if (b.text !== e.text) out.push({ ...e, kind: 'changed' });
  }
  for (const [k, e] of was) if (!is.has(k)) out.push({ ...e, kind: 'removed' });
  const at = (e: ElementChange) => ORDER.indexOf(e.item);
  return out.sort((a, b) => at(a) - at(b));
}

/** Items whose elements are used by their name, for they have no ID to cite. */
const BY_NAME = new Set(['roles', 'glossary', 'modules', 'permissions']);
const escaped = (s: string): string => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Whether a text uses an element: it cites its ID, links its file, or says its name when it has no ID. */
function userOf(e: SpecElement, c: Prep): (x: SpecElement) => boolean {
  if (BY_NAME.has(e.item)) {
    if (e.name.length < 3) return () => false;
    const word = new RegExp(`(?<![\\p{L}\\p{N}])${escaped(e.name)}(?![\\p{L}\\p{N}])`, 'iu');
    return (x) => word.test(x.text) || (e.item === 'modules' && linked(e.text, x.path));
  }
  if (!e.key.includes(':'))
    return (x) => (/^UC-/.test(e.key) ? new RegExp(`\\b${e.key}\\b`).test(x.text) : idsIn(x.text).includes(e.key)) || linksTo(c, x, e.path);
  return (x) => linksTo(c, x, e.path);
}
/** The module a row of the index names: its folder, in the link of its first cell. */
const linked = (row: string, path: string): boolean => {
  const folder = row.match(/\]\(\.?\/?([\w-]+)\//)?.[1];
  return !!folder && path.includes(`/modules/${folder}/`);
};
/** A link to a document that is one element: `[Order](../domain/order.md)`. Of one with many, the ID says which. */
function linksTo(c: Prep, x: SpecElement, path: string): boolean {
  if (!/\/domain\/|\/architecture\//.test(path)) return false;
  const file = path.split('/').pop()!;
  return x.text.includes(`${file})`) || x.text.includes(`${file}#`) ? c.links.some((l) => l.from === x.path && l.to === path) : false;
}

/** The `## No impact` table of a development's definition. */
export function readNoImpact(model: Spec, change: string): NoImpact[] {
  const c = prep(model);
  const d = c.docOf.get(`${c.root}/changes/${change}/definition.md`);
  const t = d ? tableUnder(d, 'No impact') : null;
  return (t?.rows ?? []).map((r) => ({ changed: clean(r.cells[0]), in: clean(r.cells[1]), reason: clean(r.cells[2]) }));
}

const same = (cell: string, e: SpecElement): boolean => {
  const s = cell.toLowerCase();
  return s === e.key.toLowerCase() || s === e.name.toLowerCase() || s.split(/[\s·,]+/)[0] === e.key.toLowerCase();
};
/** Whether a cell of `In` covers an element: `all`, its item, its document, or itself; several are parted by commas. */
const covers = (cell: string, e: SpecElement): boolean =>
  cell.split(',').some((part) => {
    const s = part.trim().toLowerCase();
    const item = ITEMS.find((i) => i.key === e.item)!;
    return s === 'all' || s === item.name.toLowerCase() || s === item.key || e.path.toLowerCase().endsWith(s) || same(part.trim(), e);
  });

/** What a development changed and what is left to review, from the base's spec, the branch's, and what was said to have no impact. */
export function readImpact(base: Spec, now: Spec, noImpact: NoImpact[] = []): Impact {
  const c = prep(now);
  const changed = changesBetween(base, now);
  const touched = new Set(changed.map((e) => e.key));
  const all = [...readElements(now).values()];
  const left = new Map<string, ToReview>();
  for (const e of changed) {
    if (e.kind === 'added') continue;
    const next = reaches(e.item);
    const uses = userOf(e, c);
    const said = noImpact.filter((n) => n.reason && same(n.changed, e));
    for (const x of all) {
      if (touched.has(x.key) || !next.has(x.item) || !uses(x) || said.some((n) => covers(n.in, x))) continue;
      const known = left.get(x.key);
      if (known) known.because.push(e.key);
      else left.set(x.key, { ...x, because: [e.key] });
    }
  }
  const toReview = [...left.values()].sort((a, b) => ORDER.indexOf(a.item) - ORDER.indexOf(b.item));
  const updated = new Set(changed.map((e) => e.item)),
    waits = new Set(toReview.map((e) => e.item)),
    held = new Set(all.map((e) => e.item)),
    reached = new Set([...updated].flatMap((k) => [...reaches(k)]));
  const state = (k: string): ItemState =>
    waits.has(k) ? 'to review' : updated.has(k) ? 'updated' : reached.has(k) && !held.has(k) ? 'in the code' : 'no impact';
  const items = ITEMS.filter((i) => !i.record).map(
    (i): ItemImpact => ({
      key: i.key,
      name: i.name,
      stage: stageOf(i.key),
      state: state(i.key),
    }),
  );
  const notes = noImpact.flatMap((n) =>
    !n.reason
      ? [`No impact · ${n.changed} in ${n.in}: it says no reason`]
      : changed.some((e) => same(n.changed, e))
        ? []
        : [`No impact · ${n.changed}: it did not change here`],
  );
  const entry = changed[0]?.item ?? null;
  const moved = (keys: string[]) => items.some((i) => keys.includes(i.key) && i.state !== 'no impact');
  const by = (s: DefiningStage) => items.filter((i) => i.stage === s).map((i) => i.key);
  const stages = [
    ...(moved(by('specify')) ? ['specify'] : []),
    ...(moved(by('architect')) ? ['architect'] : []),
    ...(items.some((i) => SEEN.has(i.key) && (i.state === 'updated' || i.state === 'to review')) ? ['design'] : []),
    'build',
    'verify',
  ];
  return { changed, toReview, items, entry, type: typeOf(changed), stages, notes };
}

/** The kind of development some changes read as: from the first item that changed, but for a module that comes or goes. */
export function typeOf(changed: ElementChange[]): DevelopmentType {
  if (!changed.length) return typeNamed('correction');
  if (changed.every((e) => e.kind === 'removed')) return typeNamed('retirement');
  if (changed.some((e) => e.item === 'modules' && e.kind !== 'changed')) return typeNamed('module-change');
  return DEVELOPMENT_TYPES.find((t) => t.entry.includes(changed[0].item))!;
}

/** Where two developments cross: both change the same element, or one changes what the other's uses. */
export interface Crossing {
  mine: string;
  theirs: string;
  item: string;
  /** `same`: both changed it. `uses`: what one changed is used by what the other did. */
  how: 'same' | 'uses';
}
export function crossings(now: Spec, mine: ElementChange[], theirs: ElementChange[]): Crossing[] {
  const c = prep(now);
  const out: Crossing[] = [];
  const cross = (from: ElementChange, to: ElementChange) => from.kind !== 'added' && reaches(from.item).has(to.item) && userOf(from, c)(to);
  for (const a of mine)
    for (const b of theirs) {
      if (a.key === b.key) {
        // The same edit on both sides is no contradiction: one was merged into the other.
        if (a.text !== b.text || a.kind !== b.kind) out.push({ mine: a.key, theirs: b.key, item: a.item, how: 'same' });
      } else if (cross(a, b) || cross(b, a)) out.push({ mine: a.key, theirs: b.key, item: a.item, how: 'uses' });
    }
  return out;
}
