// pedd check, `complete`: what an item's own page asks for and nobody answered. One line per item and question, with
// the names it lacks, so a project written before the question reads one line and not fifty (DEC-76).
import type { Spec } from '@openpedd/reader';
import { readElements } from '@openpedd/reader';
import type { Doc, DocTable } from '@openpedd/reader/markdown';
import { readDoc, sectionTables } from '@openpedd/reader/markdown';
import { none, plain } from './cells.js';
import type { Check, Context, Finding } from './index.js';

const NAMED = 5;
const list = (names: string[]) => `${names.slice(0, NAMED).join(', ')}${names.length > NAMED ? ` and ${names.length - NAMED} more` : ''}`;
const col = (t: DocTable, re: RegExp) => t.header.findIndex((h) => re.test(plain(h)));
/** The tables of a `## <heading>` section. */
const under = (d: Doc, re: RegExp): DocTable[] =>
  d.headings.filter((h) => h.level >= 2 && re.test(plain(h.text))).flatMap((h) => sectionTables(d, h));

/** What the brand's page asks a screen for: each field, and the words that answer it in a guideline. */
const BRAND: [string, RegExp][] = [
  ['its name', /\bname\b|\bnombre\b/i],
  ['its logo', /\blogo|\bisotipo|\bwordmark/i],
  ['its colors', /\bcolou?rs?\b|\bcolores\b|\bpalette\b/i],
  ['its type', /\btype(face)?\b|\btypography\b|\bfonts?\b|\btipograf/i],
  ['its tone', /\btone\b|\bvoice\b|\btono\b|\bvoz\b/i],
];

function completeCheck(model: Spec, { spec, tests, locales }: Context) {
  const failures: Finding[] = [];
  const warnings: Finding[] = [];
  const f = `${spec}/foundations`;
  const docs = model.documents.filter((d) => d.path.startsWith(`${spec}/`)).map((d) => ({ ...readDoc(d.path, d.text), fm: d.frontmatter }));
  const at = (dir: string) => docs.filter((d) => d.path.startsWith(`${f}/${dir}/`));
  const ask = (path: string, line: number | undefined, names: string[], says: string) => {
    if (names.length) warnings.push({ path, line, message: `${says}: ${list(names)} (DEC-76)` });
  };

  // Brand: once it is written, each field is there or says `pending`.
  const brand = at('brand').filter((d) => !/\*\*Empty\.\*\*/.test(d.text));
  if (brand.length) {
    const text = brand.map((d) => d.text).join('\n');
    ask(
      brand[0].path,
      undefined,
      BRAND.filter(([, re]) => !re.test(text)).map(([n]) => n),
      'the brand does not say, not even as `pending`',
    );
  }

  // Entities: examples, and whether each field is personal. The field is asked where some entity already answers it.
  const entities = at('domain').flatMap((d) => {
    const h1 = d.headings.find((h) => h.level === 1);
    const m = h1 && plain(h1.text).match(/^(ENT-\d+)\s+·\s+(.*)$/);
    return m ? [{ d, name: m[2], fields: under(d, /^fields$/i)[0] }] : [];
  });
  const shown = entities.filter(
    (e) => e.d.headings.some((h) => /^examples?$/i.test(plain(h.text))) || /^\|\s*[*`]*examples?[*`]*\s*\|/im.test(e.d.text),
  );
  if (shown.length)
    ask(
      `${f}/domain`,
      undefined,
      entities.filter((e) => !shown.includes(e)).map((e) => e.name),
      'entities with no real example, which the client confirms by reading',
    );
  const personal = entities.filter((e) => e.fields && col(e.fields, /^personal$/i) >= 0);
  if (personal.length) {
    const blank = personal.flatMap((e) => {
      const i = col(e.fields, /^personal$/i);
      return e.fields.rows.filter((r) => !plain(r.cells[i] ?? '')).map((r) => `${e.name} · ${plain(r.cells[0])}`);
    });
    const without = entities.filter((e) => e.fields && !personal.includes(e)).map((e) => e.name);
    ask(`${f}/domain`, undefined, [...without, ...blank], 'fields that do not say whether they are personal');
  }

  // General requirements: a number and how it is measured; a default somebody confirmed.
  for (const d of docs.filter((x) => x.path.startsWith(`${f}/`)))
    for (const t of d.tables) {
      if (!/^(nfr|id)$/i.test(plain(t.header[0]))) continue;
      const rows = t.rows.filter((r) => /^NFR-/.test(plain(r.cells[0])));
      if (!rows.length) continue;
      const by = col(t, /^(measured|verified) by$/i),
        ok = col(t, /^confirmed( by)?$/i);
      const ids = (rs: typeof rows) => rs.map((r) => plain(r.cells[0]));
      ask(d.path, t.line, ids(rows.filter((r) => by < 0 || none(r.cells[by] ?? ''))), 'requirements that do not say how they are measured');
      // WCAG 2.2 AA or a yes or no is measured with no number: only those that name a size are asked for one.
      ask(
        d.path,
        t.line,
        ids(
          rows.filter(
            (r) => /\b(fast|quick|soon|slow|many|few|rápid|pront|much[oa]s)\w*/i.test(r.cells.join(' ')) && !/\d/.test(r.cells.slice(1).join(' ')),
          ),
        ),
        'requirements with no number',
      );
      if (ok >= 0)
        ask(
          d.path,
          t.line,
          ids(rows.filter((r) => none(r.cells[ok] ?? '') || /^(default|proposed)$/i.test(plain(r.cells[ok])))),
          'defaults nobody confirmed',
        );
    }

  // Glossary: a label two names share: a person says whether they are one thing.
  const glossary = docs.find((d) => d.path === `${f}/glossary.md`);
  for (const locale of glossary ? locales : []) {
    const names = new Map<string, { name: string; line: number }[]>();
    for (const t of glossary!.tables) {
      const i = t.header.findIndex((h, n) => n > 0 && plain(h).toLowerCase() === locale.toLowerCase());
      if (i < 0) continue;
      for (const r of t.rows) {
        const label = plain(r.cells[i] ?? '').toLowerCase();
        if (label && label !== '—') (names.get(label) ?? names.set(label, []).get(label)!).push({ name: plain(r.cells[0]), line: r.line });
      }
    }
    for (const [label, of] of names)
      if (new Set(of.map((x) => x.name.replace(/[^\p{L}\d]/gu, '').toLowerCase())).size > 1)
        warnings.push({
          path: glossary!.path,
          line: of[0].line,
          message: `“${label}” (${locale}) is the label of ${list(of.map((x) => x.name))}: say whether they are one thing (DEC-76)`,
        });
  }

  // Modules: each entity has one owner. Asked once a module says which it owns.
  const owners = new Map<string, Set<string>>();
  const index = docs.find((d) => d.path === `${spec}/modules/README.md`);
  for (const t of index?.tables ?? []) {
    const i = col(t, /^(entities|owns)$/i);
    if (i < 0 || !/^module$/i.test(plain(t.header[0]))) continue;
    for (const r of t.rows)
      for (const id of (r.cells[i] ?? '').match(/\bENT-\d+\b/g) ?? []) (owners.get(id) ?? owners.set(id, new Set()).get(id)!).add(plain(r.cells[0]));
  }
  for (const [id, by] of owners)
    if (by.size > 1) failures.push({ path: index!.path, message: `${id} is owned by ${list([...by])}: an entity has one owner (RULE-54)` });
  if (owners.size)
    ask(
      index!.path,
      undefined,
      entities.filter((e) => !owners.has(plain(e.d.headings[0].text).match(/ENT-\d+/)![0])).map((e) => e.name),
      'entities no module owns',
    );

  // PRD: what the client said is kept in its Notes only while it is a draft.
  for (const p of model.prds) {
    const d = docs.find((x) => x.path === p.path);
    const h = d?.headings.find((x) => x.level === 2 && /^notes$/i.test(plain(x.text)));
    if (h && d!.fm.status && d!.fm.status !== 'draft')
      failures.push({
        path: p.path,
        line: h.line,
        message: `it is \`${d!.fm.status}\` and still has \`## Notes\`: what they say goes into the PRD, or is dropped (DEC-76)`,
      });
  }

  // Screens: what each one is opened for, asked once some say it.
  const map = docs.find((d) => d.path === `${f}/architecture/screen-map.md`);
  const purpose = map ? under(map, /^purpose$/i)[0] : null;
  if (purpose?.rows.length) {
    const said = new Set(purpose.rows.filter((r) => r.cells.slice(1).some((c) => !none(c))).map((r) => plain(r.cells[0]).toLowerCase()));
    const screens = (under(map!, /^screens$/i)[0]?.rows ?? []).map((r) => plain(r.cells[1] ?? '')).filter((s) => s && s !== '—');
    ask(map!.path, purpose.line, [...new Set(screens.filter((s) => !said.has(s.toLowerCase())))], 'screens that do not say what they are opened for');
  }

  // Tests: a rule nobody tests, and an action with no test. Asked once a test names one.
  if (tests) {
    const text = tests.join('\n');
    const elements = [...readElements(model).values()];
    const rules = elements.filter((e) => e.item === 'rules');
    const tested = (id: string) => new RegExp(`\\b${id.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}(?![\\w.-])`).test(text);
    if (rules.some((r) => tested(r.key)))
      ask(
        rules[0].path,
        undefined,
        rules.filter((r) => !tested(r.key)).map((r) => r.key),
        'rules no test names',
      );
    const actions = elements.filter((e) => e.item === 'permissions');
    if (actions.some((a) => tested(a.name)))
      ask(
        actions[0].path,
        undefined,
        actions.filter((a) => !tested(a.name)).map((a) => a.name),
        'actions no test names',
      );
  }
  return { failures, warnings };
}

export const complete: Check = {
  name: 'complete',
  summary: "what an item's page asks for and nobody answered: warnings; an entity with two owners, or Notes in an approved PRD, fails (DEC-76)",
  run: completeCheck,
};
