// sequence: one UML sequence diagram per `#### Sequence` block of a flow, or of an ADR, written by hand in
// Mermaid (`sequenceDiagram`) where the map of a definition says a flow needs one (ARCH-24, DEC-47). Each
// participant a node in the order it appears; each message an edge in order, with its kind and the
// fragment it is in (`alt`, `opt`, `loop`, `par`).

import { prep } from '../model/prep.js';
import type { Spec } from '../model/spec.js';
import type { Loose, View, ViewEdge, ViewNode, ViewSources } from './common.js';
import { loose, view } from './common.js';

/** One message of a sequence: who sends, who receives, its kind, its text and the fragments it is inside. */
export interface Message {
  from: string;
  to: string;
  kind: 'sync' | 'reply' | 'async' | 'lost';
  text: string;
  fragment: string | null;
}
/** A parsed sequence: its participants in order, with their labels, and its messages. */
export interface Sequence {
  participants: { id: string; label: string; actor: boolean }[];
  messages: Message[];
}

const ARROW = /^([^\s:>-]+)\s*(-->>|->>|--\)|-\)|--x|-x|-->|->)\s*[+-]?([^\s:]+)\s*:\s*(.*)$/;
const KIND: Record<string, Message['kind']> = {
  '->>': 'sync',
  '->': 'sync',
  '-->>': 'reply',
  '-->': 'reply',
  '-)': 'async',
  '--)': 'async',
  '-x': 'lost',
  '--x': 'lost',
};

/** Reads the Mermaid text of a `sequenceDiagram`. Lines it does not know are left out. */
export function parseSequence(text: string): Sequence {
  const participants: Sequence['participants'] = [];
  const messages: Message[] = [];
  const stack: string[] = [];
  const add = (id: string, label = id, actor = false) => {
    if (!participants.some((p) => p.id === id)) participants.push({ id, label, actor });
  };
  for (const raw of text.split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('%%') || /^sequenceDiagram\b/.test(line) || /^autonumber\b/.test(line)) continue;
    const decl = line.match(/^(participant|actor)\s+(\S+)(?:\s+as\s+(.+))?$/);
    if (decl) {
      add(decl[2], decl[3]?.trim() || decl[2], decl[1] === 'actor');
      continue;
    }
    const frag = line.match(/^(alt|opt|loop|par|critical|break)\b\s*(.*)$/);
    if (frag) {
      stack.push(`${frag[1]}${frag[2] ? ` [${frag[2]}]` : ''}`);
      continue;
    }
    const branch = line.match(/^(else|and|option)\b\s*(.*)$/);
    if (branch && stack.length) {
      const top = stack.pop()!.split(' ')[0];
      stack.push(`${top}${branch[2] ? ` [${branch[2]}]` : ' [else]'}`);
      continue;
    }
    if (/^end$/.test(line)) {
      stack.pop();
      continue;
    }
    const m = line.match(ARROW);
    if (!m) continue;
    add(m[1]);
    add(m[3]);
    messages.push({ from: m[1], to: m[3], kind: KIND[m[2]] ?? 'sync', text: m[4].trim(), fragment: stack.length ? stack.join(' › ') : null });
  }
  return { participants, messages };
}

/** Each `#### Sequence` of a document, with the flow or title it belongs to and its Mermaid text. */
function blocksOf(text: string, title: string): { owner: string; line: number; mermaid: string | null }[] {
  const lines = text.split('\n');
  const out: { owner: string; line: number; mermaid: string | null }[] = [];
  let owner = title;
  for (let i = 0; i < lines.length; i++) {
    const h = lines[i].match(/^(#{2,6})\s+(.*)$/);
    if (!h) continue;
    if (/^F\d+\b/.test(h[2])) owner = h[2].replace(/\s*\[#.*\]$/, '');
    if (!/^sequence\b/i.test(h[2])) continue;
    let mermaid: string | null = null;
    for (let j = i + 1; j < lines.length && !/^#{1,6}\s/.test(lines[j]); j++) {
      if (!/^```\s*mermaid/.test(lines[j])) continue;
      const end = lines.findIndex((l, k) => k > j && /^```\s*$/.test(l));
      const body = lines.slice(j + 1, end < 0 ? lines.length : end).join('\n');
      if (/^\s*sequenceDiagram\b/.test(body)) mermaid = body;
      break;
    }
    out.push({ owner, line: i + 1, mermaid });
  }
  return out;
}

export function build(model: Spec, sources: ViewSources): { view: View; loose: Loose[] } {
  const c = prep(model, sources);
  const docs = model.documents.filter((d) => d.path.startsWith(`${c.root}/modules/`) || d.path.startsWith(`${c.root}/decisions/ADR-`));
  const nodes: ViewNode[] = [],
    edges: ViewEdge[] = [],
    out: Loose[] = [];
  for (const d of docs) {
    const title = String(d.frontmatter.title ?? d.path);
    for (const b of blocksOf(d.text, title)) {
      const rel = d.path.slice(c.root.length + 1).replace(/\.md$/, '');
      const g = `${rel}:${b.owner.split(' ')[0]}`;
      if (!b.mermaid) {
        out.push(
          loose('sequence', 'empty-sequence', {
            id: g,
            says: b.owner,
            path: d.path,
            line: b.line,
            message: 'a `Sequence` heading with no `sequenceDiagram` block in Mermaid under it',
          }),
        );
        continue;
      }
      const s = parseSequence(b.mermaid);
      nodes.push({ id: `seq:${g}`, type: 'sequence', label: b.owner, mermaid: b.mermaid, group: g, at: d.path, line: b.line });
      s.participants.forEach((p, i) => {
        nodes.push({ id: `seq:${g}:${p.id}`, type: p.actor ? 'actor' : 'participant', label: p.label, order: i, group: g, at: d.path, line: b.line });
      });
      s.messages.forEach((m, i) => {
        edges.push({
          from: `seq:${g}:${m.from}`,
          to: `seq:${g}:${m.to}`,
          type: m.kind,
          label: m.text,
          seq: i + 1,
          ...(m.fragment ? { fragment: m.fragment } : {}),
          at: d.path,
          line: b.line,
        });
      });
    }
  }
  if (!nodes.length && !out.length)
    return {
      view: view({
        sources: [`${c.root}/modules/`],
        empty: {
          artifact: 'sequence of a flow',
          fill: 'a `#### Sequence` under a flow that talks to an outside service or runs asynchronously, with a Mermaid `sequenceDiagram` block',
        },
      }),
      loose: out,
    };
  return { view: view({ sources: [...new Set(nodes.map((n) => n.at as string))], nodes, edges }), loose: out };
}
