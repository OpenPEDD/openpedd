// readItems: the 19 items and 2 records a product is defined with (ARCH-24, DEC-57, DEC-59), each with what it
// needs first and whether the spec holds it.

import type { Doc } from './markdown.js';
import { clean, colOf, tableUnder } from './markdown.js';
import type { Spec } from './spec.js';
import { readUseCases } from './use-cases.js';
import { prep } from './views/prep.js';

export type ItemPart = 'Business' | 'Domain' | 'Product' | 'Architecture';
/** An item or a record of a definition. `needs`: the keys of what it needs first, as its page lists them. */
export interface Item {
  key: string;
  name: string;
  part: ItemPart;
  record?: boolean;
  needs: string[];
}
/** An item, read: `written` is null when the spec alone cannot tell; `at`, where it is or where it goes. */
export interface ItemRead extends Item {
  written: boolean | null;
  at: string;
}
export interface ItemsOptions {
  /** The keys of the items the code holds (`views` of workspace.yaml): not written in the spec is not missing. */
  inCode?: string[];
}

/** The items and records, in the order they open. Each `key` is the name of its page in `architecture/items/`. */
export const ITEMS: Item[] = [
  { key: 'goal', name: 'Goal', part: 'Business', needs: [] },
  { key: 'roles', name: 'Roles', part: 'Business', needs: ['goal'] },
  { key: 'initial-assessment', name: 'Initial Assessment', part: 'Business', record: true, needs: ['goal', 'roles'] },
  { key: 'processes', name: 'Processes', part: 'Business', needs: ['goal', 'roles'] },
  { key: 'glossary', name: 'Glossary', part: 'Domain', needs: ['processes'] },
  { key: 'rules', name: 'Rules', part: 'Domain', needs: ['processes', 'glossary'] },
  { key: 'entities', name: 'Entities', part: 'Domain', needs: ['processes', 'glossary', 'rules'] },
  { key: 'general-requirements', name: 'General Requirements', part: 'Product', needs: ['goal', 'roles', 'processes'] },
  { key: 'brand', name: 'Brand', part: 'Product', needs: ['goal'] },
  { key: 'design-system', name: 'Design System', part: 'Product', needs: ['brand'] },
  { key: 'use-cases', name: 'Use Cases', part: 'Product', needs: ['goal', 'roles', 'processes', 'rules', 'entities'] },
  { key: 'modules', name: 'Modules', part: 'Product', needs: ['processes', 'entities', 'use-cases'] },
  {
    key: 'screens-and-navigation',
    name: 'Screens and Navigation',
    part: 'Product',
    needs: ['roles', 'processes', 'entities', 'modules', 'use-cases'],
  },
  { key: 'permissions', name: 'Permissions', part: 'Product', needs: ['roles', 'processes', 'modules', 'use-cases', 'screens-and-navigation'] },
  { key: 'system', name: 'System Structure', part: 'Architecture', needs: ['goal', 'processes', 'general-requirements', 'modules'] },
  { key: 'environments', name: 'Environments', part: 'Architecture', needs: ['goal', 'general-requirements', 'system'] },
  { key: 'authentication', name: 'Authentication', part: 'Architecture', needs: ['roles', 'system', 'environments'] },
  {
    key: 'prd',
    name: 'PRD',
    part: 'Product',
    needs: [
      'processes',
      'rules',
      'entities',
      'general-requirements',
      'design-system',
      'modules',
      'use-cases',
      'screens-and-navigation',
      'permissions',
    ],
  },
  { key: 'data', name: 'Data', part: 'Architecture', needs: ['entities', 'permissions', 'environments', 'prd'] },
  { key: 'integrations', name: 'Integrations', part: 'Architecture', needs: ['processes', 'use-cases', 'system'] },
  { key: 'seed-data', name: 'Seed Data', part: 'Architecture', record: true, needs: ['initial-assessment', 'entities', 'data'] },
];

/** A template's document nobody filled yet says so (`**Empty.**`). */
const filled = (d: Doc | null | undefined): d is Doc => !!d && !/^\*\*Empty\.\*\*/m.test(d.lines.join('\n'));

/**
 * Each item of the definition, read from the spec. It only says whether something is written, never
 * whether it is good or complete: that is each item's own standard.
 */
export function readItems(model: Spec, { inCode = [] }: ItemsOptions = {}): ItemRead[] {
  const c = prep(model);
  const f = `${c.root}/foundations`;
  const under = (dir: string) => c.docs.filter((d) => d.path.startsWith(`${f}/${dir}/`));
  const isGuide = (d: Doc) => /\/(README|index|stages)\.md$/.test(d.path);
  /** The rows with something in them, of the tables whose first column is named so. */
  const rows = (docs: Doc[], first: RegExp) =>
    docs
      .flatMap((d) => d.tables)
      .filter((t) => first.test(clean(t.header[0])))
      .flatMap((t) => t.rows)
      .filter((r) => clean(r.cells[0]));
  const found = (d: Doc | null | undefined, otherwise: string) => d?.path ?? otherwise;

  const foundations = c.docs.filter((d) => d.path.startsWith(`${f}/`));
  const business = under('business').find((d) => !isGuide(d));
  const access =
    c.foundation('Roles & Permissions') ??
    foundations.find((d) => /(roles|permissions)[^/]*\.md$/i.test(d.path) && rows([d], /^(action|role)$/i).length) ??
    null;
  // A table whose first column is `Action`, or any under `## Permissions`: its headers may be in the client's language.
  const granted = access ? [...rows([access], /^action$/i), ...(tableUnder(access, 'Permissions')?.rows ?? [])] : [];
  const { asIs, toBe } = model.businessMap ?? {};
  const people = [...(asIs?.people ?? []), ...(toBe?.people ?? [])];
  const glossary = c.docOf.get(`${f}/glossary.md`);
  const names = (glossary?.tables ?? []).filter((t) => colOf(t.header, /^old name$/i) < 0).flatMap((t) => t.rows);
  const rule = under('rules').find((d) => d.headings.some((h) => /^`?RULE-\d+/.test(h.text)));
  const quality = c.foundation('Quality Standards');
  const brand = under('brand').find((d) => !isGuide(d) && filled(d));
  const system = c.foundation('Brand System');
  const map = c.docOf.get(`${f}/architecture/screen-map.md`);
  const screens = map ? (tableUnder(map, 'Screens')?.rows.filter((r) => r.cells.some((x) => clean(x))) ?? []) : [];
  const architecture = under('architecture').find((d) => !isGuide(d) && d !== map && d !== access);
  const policy = c.foundation('Security Policy');
  const integrations = c.foundation('Integrations');

  // What the spec may not say, and is not missing: a product with no screens has no screen map; the design
  // system, the environments, the sign-in and the tables may live in the code alone.
  const orUnknown = (yes: boolean) => yes || null;
  const read: Record<string, [boolean | null, string]> = {
    goal: [!!business, found(business, `${f}/business/`)],
    roles: [
      granted.length > 0 || people.length > 0 || (!!access && rows([access], /^role$/i).length > 0),
      found(access, `${f}/roles-and-permissions.md`),
    ],
    'initial-assessment': [orUnknown(!!asIs), asIs?.path ?? `${f}/business-map/initial-assessment.md`],
    processes: [(toBe?.processes.length ?? 0) > 0, toBe?.path ?? `${f}/business-map/processes.md`],
    glossary: [names.length > 0, `${f}/glossary.md`],
    rules: [!!rule || (asIs?.rules.length ?? 0) > 0, found(rule, `${f}/rules/`)],
    entities: [c.entities.size > 0, `${f}/domain/`],
    'general-requirements': [quality ? rows([quality], /^nfr$/i).length > 0 : false, found(quality, `${f}/quality-standards.md`)],
    brand: [!!brand, found(brand, `${f}/brand/`)],
    'design-system': [orUnknown(filled(system)), found(system, `${f}/brand/`)],
    modules: [c.modules.size + c.unmapped.size > 0, `${c.root}/modules/README.md`],
    // A PRD's flows are its use cases: a project from before the list has them there.
    'use-cases': [readUseCases(model).useCases.length > 0, `${f}/use-cases.md`],
    'screens-and-navigation': [map ? screens.length > 0 : null, `${f}/architecture/screen-map.md`],
    permissions: [granted.length > 0, found(access, `${f}/roles-and-permissions.md`)],
    system: [!!architecture, found(architecture, `${f}/architecture/`)],
    environments: [orUnknown(!!c.foundation('Delivery Pipeline')), found(c.foundation('Delivery Pipeline'), `${f}/delivery-pipeline.md`)],
    authentication: [null, found(policy, `${f}/security-policy.md`)],
    prd: [model.prds.length > 0, `${c.root}/modules/`],
    data: [orUnknown(!!policy && rows([policy], /^table$/i).length > 0), found(policy, `${f}/security-policy.md`)],
    integrations: [!!integrations && rows([integrations], /^int(-nn)?$/i).length > 0, found(integrations, `${f}/integrations.md`)],
    'seed-data': [null, `${f}/`],
  };
  return ITEMS.map((i) => {
    const [written, at] = read[i.key];
    return { ...i, written: !written && inCode.includes(i.key) ? null : written, at };
  });
}
