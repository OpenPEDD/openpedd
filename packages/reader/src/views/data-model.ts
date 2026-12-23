// data-model: each table as the ORM's schema in the code holds it, the entity it is, and where the two differ
// (DEC-39, DEC-71, DEC-72). Loose is only what the code has and the spec never says: an entity is written before its
// table, so what is missing in the code is shown, never loose.
import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import { compare, meet, schemaOf } from '../model/tables.js';
import type { Loose, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { at, loose, view } from './common.js';

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const schema = schemaOf(c);
  const empty = (fill: string) => view({ sources: schema ? [schema.path] : [], empty: { artifact: 'schema in the code', fill } });
  if (!schema) return { view: empty('`views.data-model` of `workspace.yaml`: the path of what the ORM keeps, and its `format`'), loose: [] };
  const prisma = schema.format === 'prisma';
  if (schema.problem)
    return {
      view: empty(`\`${schema.path}\`, once it can be read: ${schema.problem}`),
      loose: schema.found
        ? [loose('data-model', 'unreadable-schema', { id: 'schema', says: schema.path, path: schema.path, line: 1, message: schema.problem })]
        : [],
    };
  if (!schema.found)
    return {
      view: empty(
        prisma
          ? `the schema, in \`${schema.path}\`: \`schema.prisma\`, or from Prisma 8 the \`contract.json\` that \`prisma contract emit\` writes, and it is committed`
          : `the state of the first migration, in \`${schema.path}\`: \`drizzle-kit generate\` writes it, and it is committed`,
      ),
      loose: [],
    };

  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [];
  const met = meet(c, schema);
  const here = { at: schema.path, line: 1 };
  for (const { table: t, is, entities } of met) {
    const id = `table:${t.id}`;
    nodes.push({
      id,
      type: 'table',
      label: t.id,
      group: 'tables',
      ...here,
      is: entities.length ? entities[0].id : is === 'unknown' ? null : is,
      protection: t.guarded === null ? null : t.guarded ? 'row-level security' : 'none',
      fields: t.columns.map((x) => {
        const fk = t.foreignKeys.find((f) => f.columns.includes(x.name));
        return {
          name: x.name,
          type: x.type,
          holds: [x.key && 'key', fk && `→ ${fk.to}`, x.unique && !x.key && 'unique', x.nullable && 'may be empty'].filter(Boolean).join(' · '),
          ...(x.key ? { key: 'PK' } : fk ? { key: 'FK' } : {}),
        };
      }),
    });
    for (const f of t.foreignKeys) {
      const held = f.columns.map((n) => t.columns.find((x) => x.name === n));
      edges.push({
        from: id,
        to: `table:${f.to}`,
        type: 'references',
        label: f.columns.join(', '),
        optional: held.some((x) => x?.nullable),
        alone: held.length === 1 && Boolean(held[0]?.unique),
        ...here,
      });
    }
    for (const entity of entities) {
      if (!nodes.some((n) => n.id === entity.id))
        nodes.push({ id: entity.id, type: 'entity', label: entity.name, group: 'entities', at: at(entity.path, null), line: entity.line });
      edges.push({ from: id, to: entity.id, type: 'is', ...here });
    }
    if (is === 'unknown')
      out.push(
        loose('data-model', t.comment ? 'unknown-entity' : 'undocumented', {
          id,
          says: t.id,
          path: schema.path,
          line: 1,
          message: t.comment
            ? `its comment says \`${t.comment}\`, which no entity is`
            : `is no entity: write its entity, name the one it is with ${prisma ? '`/// ENT-nn` above its model, or `/// system`' : "COMMENT ON TABLE … IS 'ENT-nn', or 'system'"} when only the system needs it`,
        }),
      );
  }
  const rows = compare(c, met);
  const matrix = rows.length
    ? [
        {
          id: 'comparison',
          title: 'What is written against the code',
          group: 'tables',
          rows: rows.map((r) => r.what),
          cols: ['In the spec', 'In the code', 'Answer'],
          cells: rows.map((r) => [r.inSpec, r.inCode, r.answer]),
          ...here,
        },
      ]
    : null;
  return { view: view({ sources: [schema.path], nodes, edges, matrix }), loose: out };
}
