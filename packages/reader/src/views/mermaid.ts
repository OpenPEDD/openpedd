// toMermaid: one view as Markdown ready to paste in a PR or a README (FR-VEW-08): its graph in a
// ```mermaid block (`stateDiagram-v2`, `erDiagram` or `flowchart`), and each matrix as a table.
import type { Matrix, ViewEdge, ViewEmpty, ViewNode } from './common.js';

/** A view as `toMermaid` reads it. */
export interface MermaidInput {
  nodes: ViewNode[];
  edges: ViewEdge[];
  matrix?: unknown[] | null;
  empty?: unknown;
}

const safe = (id: unknown): string => `n_${String(id).replace(/[^A-Za-z0-9]/g, '_')}`;
const text = (s: unknown): string =>
  String(s ?? '')
    .replace(/"/g, '#quot;')
    .replace(/</g, '#lt;')
    .replace(/>/g, '#gt;')
    .replace(/\|/g, '#124;')
    .replace(/[\n\r]+/g, ' ')
    .trim();
const cell = (s: unknown): string =>
  String(s ?? '')
    .replace(/\|/g, '\\|')
    .replace(/\n/g, ' ');

function states(view: MermaidInput): string {
  const lines = ['stateDiagram-v2'];
  const groups = [...new Set(view.nodes.map((n) => n.group))];
  for (const g of groups) {
    const ns = view.nodes.filter((n) => n.group === g);
    if (groups.length > 1) lines.push(`  state "${text(g)}" as ${safe(g)} {`);
    const pad = groups.length > 1 ? '    ' : '  ';
    for (const n of ns) lines.push(`${pad}state "${text(n.label)}" as ${safe(n.id)}`);
    const first = ns.find((n) => n.status === 'initial');
    if (first) lines.push(`${pad}[*] --> ${safe(first.id)}`);
    for (const e of view.edges.filter((x) => ns.some((n) => n.id === x.from)))
      lines.push(`${pad}${safe(e.from)} --> ${safe(e.to)}${e.label ? ` : ${text(e.label).replace(/:/g, ' ')}` : ''}`);
    if (groups.length > 1) lines.push('  }');
  }
  return lines.join('\n');
}

/** An entity-relationship diagram, of the entities or of the tables. */
function er(view: MermaidInput, drawn: 'entity' | 'table'): string {
  const lines = ['erDiagram'];
  for (const n of view.nodes.filter((x) => x.type === drawn)) {
    const says = drawn === 'table' ? n.is : n.id;
    lines.push(`  ${safe(n.id)}["${text(`${n.label}${says ? ` (${says})` : ''}`)}"] {`);
    for (const f of (n.fields as { name: string; type?: string; key?: string }[] | undefined) || [])
      lines.push(
        `    ${(f.type || 'field').replace(/[^A-Za-z0-9_]/g, '_') || 'field'} ${String(f.name).replace(/[^A-Za-z0-9_]/g, '_') || 'field'}${f.key ? ` ${f.key}` : ''}`,
      );
    lines.push('  }');
  }
  for (const e of view.edges.filter((x) => x.type === 'relation')) {
    const ends = /\[\]/.test(e.label || '') ? '||--o{' : e.ends === 'optional' ? '||--o|' : '||--||';
    lines.push(`  ${safe(e.from)} ${ends} ${safe(e.to)} : "${text(e.label)}"`);
  }
  // A foreign key: how many rows hold it on its own table, one or none on the one it points to.
  for (const e of view.edges.filter((x) => x.type === 'references'))
    lines.push(`  ${safe(e.from)} ${e.alone ? '|o' : '}o'}--${e.optional ? 'o|' : '||'} ${safe(e.to)} : "${text(e.label)}"`);
  return lines.join('\n');
}

function flowchart(view: MermaidInput, dir: string): string {
  const lines = [`flowchart ${dir}`];
  const groups = [...new Set(view.nodes.map((n) => n.group ?? ''))];
  for (const g of groups) {
    const ns = view.nodes.filter((n) => (n.group ?? '') === g);
    if (g && groups.length > 1) lines.push(`  subgraph ${safe(`g_${g}`)}["${text(g)}"]`);
    for (const n of ns) lines.push(`    ${safe(n.id)}["${text(n.label)}${/^[a-z]+:/.test(n.id) ? '' : ` · ${text(n.id)}`}"]`);
    if (g && groups.length > 1) lines.push('  end');
  }
  for (const e of view.edges) lines.push(`  ${safe(e.from)} -->|${text([e.type, e.label].filter(Boolean).join(': '))}| ${safe(e.to)}`);
  return lines.join('\n');
}

function useCases(view: MermaidInput): string {
  const lines = ['usecase-beta'];
  for (const n of view.nodes.filter((x) => x.type === 'actor')) lines.push(`  actor ${safe(n.id)} as "${text(n.label)}"`);
  for (const g of [...new Set(view.nodes.filter((x) => x.type !== 'actor').map((x) => x.group))]) {
    lines.push(`  rectangle "${text(g)}" {`);
    for (const n of view.nodes.filter((x) => x.type !== 'actor' && x.group === g)) lines.push(`    usecase ${safe(n.id)} as "${text(n.label)}"`);
    lines.push('  }');
  }
  for (const e of view.edges)
    lines.push(
      e.type === 'uses'
        ? `  ${safe(e.from)} --> ${safe(e.to)}`
        : `  ${safe(e.from)} ..> ${safe(e.to)} : ${e.type === '«include»' ? '<<include>>' : '<<extend>>'}`,
    );
  return lines.join('\n');
}

function table(m: Matrix): string {
  return [
    `**${m.title}**`,
    '',
    `| | ${m.cols.map(cell).join(' | ')} |`,
    `|---|${m.cols.map(() => '---').join('|')}|`,
    ...m.rows.map((r, i) => `| ${cell(r)} | ${m.cells[i].map(cell).join(' | ')} |`),
  ].join('\n');
}

/** One view of `views.json` as Markdown: its diagram in a ```mermaid block, then its matrices as tables. */
export function toMermaid(view: MermaidInput | null | undefined, kind?: string): string {
  if (!view) return '';
  const empty = view.empty as ViewEmpty | null | undefined;
  if (empty) return `_${kind ?? 'This view'} is empty: it needs ${empty.artifact}. ${empty.fill}._\n`;
  const parts: string[] = [];
  // A sequence is written in Mermaid already: each one as it was written (DEC-47).
  if (kind === 'sequence')
    for (const n of view.nodes.filter((x) => x.type === 'sequence'))
      parts.push([`**${n.label}**`, '', '```mermaid', String(n.mermaid ?? '').trim(), '```'].join('\n'));
  else if (view.nodes.length) {
    const body =
      kind === 'states'
        ? states(view)
        : kind === 'entities'
          ? er(view, 'entity')
          : kind === 'data-model'
            ? er(view, 'table')
            : kind === 'use-cases'
              ? useCases(view)
              : flowchart(view, ['prd', 'activity'].includes(kind!) ? 'LR' : 'TD');
    parts.push(['```mermaid', body, '```'].join('\n'));
  }
  for (const m of (view.matrix || []) as Matrix[]) parts.push(table(m));
  return `${parts.join('\n\n')}\n`;
}
