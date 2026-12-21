#!/usr/bin/env node
// The product's catalog of components, and whether a screen is made of it (RULE-33). Two modes:
//
//   node scan-pieces.ts [--dirs packages/ui,src/shared/components] --list [--usage apps/app/src]
//     The catalog: every component exported from those folders, with its file, the first line of its
//     docblock, its stories and whether the docblock above the stories' meta says when to use it (what
//     an agent reads to pick the piece, MKT-06). Read it before a screen is drawn or coded, when the
//     Storybook MCP is not running. The pieces with no docblock or no story are listed apart. With
//     --usage, each piece's uses across those folders, most used first: what to document first.
//
//   node scan-pieces.ts [--dirs …] [--raw table=DataTable,button=Button] <files or dirs touched>
//     For those files: which catalog pieces they use; local components that look like a piece the
//     catalog already has (same name, or the same role: a local «InboxEmptyState» next to
//     «EmptyState»); raw elements where the catalog has the piece (<button> with a <Button>, <table>
//     with the project's grid). Each hit is a candidate read in context. It measures; it decides nothing.
//
// --dirs defaults to packages/ui, the product's design system (ARCH-03). --raw maps a raw element to
// the catalog piece that replaces it, on top of button, input, textarea, select, table and dialog.
// --vendor names folders of code that is never edited (shadcn's components/ui, a generated library):
// their pieces are listed apart, as vendor, and what to document is the product's wrapper of each.
// A story file's stories belong to its meta's `component:` (and its `subcomponents`); a file grouped
// by category, with no `component:`, gives each story to the pieces that story renders. A piece's
// status is its docblock's @stable, @experimental or @deprecated; with none, unknown.
// Zero dependencies, Node 22.18+. Source: OpenPEDD design skill, RULE-33 v1.0, ARCH-25 v1.3, MKT-06 v1.1.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join, relative } from 'node:path';

const args = process.argv.slice(2);
const opt = (n: string) => {
  const i = args.indexOf(`--${n}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const list = (s: string | undefined) =>
  (s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
const P = {
  dirs: list(opt('dirs')).length ? list(opt('dirs')) : ['packages/ui'],
  vendor: list(opt('vendor')),
  raw: Object.fromEntries(list(opt('raw')).map((r) => r.split('='))),
};
const RAW: Record<string, string> = {
  button: 'Button',
  input: 'Input',
  textarea: 'Textarea',
  select: 'Select',
  table: 'Table',
  dialog: 'Dialog',
  ...P.raw,
};
const targets = args.filter((a, i) => !a.startsWith('--') && !['--dirs', '--raw', '--usage', '--vendor'].includes(args[i - 1]));
const inside = (dirs: string[], f: string) => dirs.some((d) => !relative(d, f).startsWith('..'));
// A component's name is PascalCase: LIST_SCREEN and PEDD_ROLES are constants, not pieces.
const PASCAL = /^[A-Z](?=[A-Za-z0-9]*[a-z])[A-Za-z0-9]*$/;
const EXT = /\.(tsx|jsx|vue|svelte)$/;
const SKIP = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'coverage', 'storybook-static']);

const walk = (p: string, out: string[] = [], all = false): string[] => {
  if (!existsSync(p)) return out;
  if (statSync(p).isFile()) {
    if (all || EXT.test(p) || /\.ts$/.test(p)) out.push(p);
    return out;
  }
  for (const n of readdirSync(p).sort()) if (!SKIP.has(n)) walk(join(p, n), out, all);
  return out;
};

// The catalog: exported PascalCase names, with their file and docblock's first line.
interface Piece {
  file: string;
  doc: string;
  status: string;
  replacement: string;
}
const catalog = new Map<string, Piece>();
for (const dir of P.dirs) {
  for (const file of walk(dir)) {
    if (/\.(test|spec|stories)\./.test(file)) continue;
    const text = readFileSync(file, 'utf8');
    const names = new Set<string>();
    for (const m of text.matchAll(/export\s+(?:default\s+)?(?:function|const|class)\s+([A-Z]\w*)/g)) if (PASCAL.test(m[1])) names.add(m[1]);
    for (const m of text.matchAll(/export\s*\{([^}]+)\}/g))
      for (const n of m[1].split(',')) {
        const name = n
          .trim()
          .split(/\s+as\s+/)
          .pop()!;
        if (PASCAL.test(name)) names.add(name);
      }
    for (const name of names) {
      const at = text.search(new RegExp(`(function|const|class)\\s+${name}\\b`));
      const pre = at > 0 ? text.slice(0, at) : '',
        open = pre.lastIndexOf('/**'),
        close = pre.lastIndexOf('*/');
      // Between the docblock and the declaration: only export, default, line comments and blank lines.
      const between = pre
        .slice(close + 2)
        .split('\n')
        .filter((l) => !/^\s*(\/\/.*)?$/.test(l))
        .join('\n');
      const block =
        open >= 0 && close > open && /^\s*(export\s+)?(default\s+)?$/.test(between)
          ? pre
              .slice(open + 3, close)
              .replace(/^\s*\*\s?/gm, '')
              .trim()
          : '';
      const doc = block.split('\n').find((l) => l && !l.startsWith('@')) ?? '';
      const dep = block.match(/@deprecated\b\s*([^\n]*)/);
      const status = inside(P.vendor, file)
        ? 'vendor'
        : dep
          ? 'deprecated'
          : /@(experimental|beta|preview)\b/.test(block)
            ? 'experimental'
            : /@stable\b/.test(block)
              ? 'stable'
              : 'unknown';
      if (!catalog.has(name)) catalog.set(name, { file: relative('.', file), doc, status, replacement: dep ? dep[1].trim() : '' });
    }
  }
}
if (!catalog.size) {
  console.error(`not run: no exported components under ${P.dirs.join(', ')} (pass --dirs)`);
  process.exit(3);
}

// The role a name plays: its last word, so «InboxEmptyState» and «EmptyState» share «State»… use the
// longest catalog name it ends with instead, which is the precise match.
const names = [...catalog.keys()].sort((a, b) => b.length - a.length);
const SYNONYMS: Record<string, string[]> = {
  Table: ['Table', 'Grid'],
  Grid: ['Grid', 'Table'],
  DataGrid: ['Grid', 'Table'],
  List: ['List', 'Grid', 'Table'],
  Modal: ['Dialog', 'Modal', 'Sheet'],
  Dialog: ['Dialog', 'Modal', 'Sheet'],
  Drawer: ['Sheet', 'Drawer'],
  Sheet: ['Sheet', 'Drawer', 'Dialog'],
  Pagination: ['Pager', 'Pagination'],
  Pager: ['Pager', 'Pagination'],
  Chip: ['Badge', 'Chip'],
  Badge: ['Badge', 'Chip'],
  Alert: ['Banner', 'Alert', 'Toast'],
  Banner: ['Banner', 'Alert'],
  Empty: ['EmptyState', 'Empty'],
  EmptyState: ['EmptyState', 'Empty'],
  Error: ['ErrorState', 'Error'],
  ErrorState: ['ErrorState', 'Error'],
  Dropdown: ['Menu', 'Dropdown', 'Select'],
  Menu: ['Menu', 'Dropdown'],
  Filter: ['FilterBar', 'Filter'],
  FilterBar: ['FilterBar', 'Filter'],
};
const ROLE =
  /(Table|Grid|DataGrid|List|Empty(State)?|Error(State)?|Dialog|Modal|Sheet|Drawer|Tabs?|Badge|Chip|Toast|Button|Card|Filter(Bar)?|Pager|Pagination|Skeleton|Tooltip|Popover|Menu|Dropdown|Select|Input|Field|Form|Avatar|Banner|Alert|Toolbar|Header|Footer)$/;

if (args.includes('--list') || !targets.length) {
  // Each piece's stories: the story files that render or name it, how many stories they export, and
  // whether a docblock sits right above their meta.
  const storyFiles = P.dirs
    .flatMap((d) => walk(d, [], true))
    .filter((f) => /\.stories\.(tsx|ts|jsx|js|mdx)$/.test(f))
    .map((f) => {
      const text = readFileSync(f, 'utf8');
      const component = text.match(/\bcomponent:\s*([A-Z]\w*)/)?.[1] ?? null;
      const subs = [...(text.match(/\bsubcomponents:\s*\{([^}]*)\}/)?.[1] ?? '').matchAll(/([A-Z]\w*)/g)].map((m) => m[1]);
      // Each story export with its own text, up to the next one.
      const at = [...text.matchAll(/export\s+const\s+([A-Z]\w*)\s*(?::\s*[\w<>.]+)?\s*=/g)];
      const stories = at.map((m, i) => ({ name: m[1], body: text.slice(m.index, at[i + 1]?.index ?? text.length) }));
      const metaDoc = /\*\/\s*(?:const\s+meta\b|export\s+default\b)/.test(text);
      return { f, component, subs, stories, metaDoc };
    });
  const storiesOf = (name: string) => {
    let files = 0,
      count = 0,
      metaDoc = false;
    for (const s of storyFiles) {
      // By its meta's component; a file grouped by category gives each story to what it renders.
      const n = s.component
        ? s.component === name || s.subs.includes(name)
          ? s.stories.length
          : 0
        : s.stories.filter((st) => new RegExp(`<${name}\\b`).test(st.body)).length;
      if (!n) continue;
      files++;
      count += n;
      if (s.component === name && s.metaDoc) metaDoc = true;
    }
    return { files, count, metaDoc };
  };
  const out: {
    name: string;
    file: string;
    doc: string;
    status: string;
    replacement: string;
    storyFiles: number;
    stories: number;
    metaDoc: boolean;
    uses?: number;
  }[] = [...catalog].map(([name, v]) => {
    const st = storiesOf(name);
    return {
      name,
      file: v.file,
      doc: v.doc,
      status: v.status,
      replacement: v.replacement,
      storyFiles: st.files,
      stories: st.count,
      metaDoc: st.metaDoc,
    };
  });
  const usageDirs = list(opt('usage'));
  if (usageDirs.length) {
    const uses = new Map<string, number>();
    for (const f of usageDirs.flatMap((d) => walk(d)).filter((f) => EXT.test(f) && !P.dirs.some((d) => relative(d, f).split('/')[0] !== '..'))) {
      for (const m of readFileSync(f, 'utf8').matchAll(/<([A-Z]\w*)/g)) if (catalog.has(m[1])) uses.set(m[1], (uses.get(m[1]) ?? 0) + 1);
    }
    for (const c of out) c.uses = uses.get(c.name) ?? 0;
    out.sort((a, b) => b.uses! - a.uses!);
  }
  const own = out.filter((c) => c.status !== 'vendor'),
    vendor = out.filter((c) => c.status === 'vendor');
  const noDoc = own.filter((c) => !c.doc),
    noStory = own.filter((c) => !c.stories),
    noMetaDoc = own.filter((c) => c.stories && !c.metaDoc),
    unknown = own.filter((c) => c.status === 'unknown');
  if (args.includes('--json'))
    console.log(
      JSON.stringify({
        catalog: out,
        noDoc: noDoc.map((c) => c.name),
        noStory: noStory.map((c) => c.name),
        noMetaDoc: noMetaDoc.map((c) => c.name),
        noStatus: unknown.map((c) => c.name),
        vendor: vendor.map((c) => c.name),
      }),
    );
  else {
    console.log(
      `# The catalog\n\n${out.length} components under ${P.dirs.join(', ')}. Use these before writing any markup.\n\n| Component |${usageDirs.length ? ' Uses |' : ''} Status | File | What it is for | Stories | Docblock above meta |\n|---|${usageDirs.length ? '---|' : ''}---|---|---|---|---|`,
    );
    for (const c of own)
      console.log(
        `| \`${c.name}\` |${usageDirs.length ? ` ${c.uses} |` : ''} ${c.status === 'deprecated' ? `**deprecated**${c.replacement ? `: ${c.replacement}` : ''}` : c.status} | ${c.file} | ${c.doc || '—'} | ${c.stories || '—'} | ${c.stories ? (c.metaDoc ? 'yes' : '**no**') : '—'} |`,
      );
    console.log(
      `\n## A piece an agent cannot pick well\n\n| Missing | Pieces |\n|---|---|\n| No docblock | ${noDoc.length ? noDoc.map((c) => `\`${c.name}\``).join(', ') : '0'} |\n| No story | ${noStory.length ? noStory.map((c) => `\`${c.name}\``).join(', ') : '0'} |\n| Stories with no docblock above meta | ${noMetaDoc.length ? noMetaDoc.map((c) => `\`${c.name}\``).join(', ') : '0'} |\n| No status tag (\`@stable\`, \`@experimental\`, \`@deprecated\`) | ${unknown.length ? unknown.map((c) => `\`${c.name}\``).join(', ') : '0'} |`,
    );
    if (vendor.length)
      console.log(
        `\n## Vendor pieces: never edited; document the product's wrapper of each, or propose one\n\n${vendor.map((c) => `\`${c.name}\`${usageDirs.length ? ` ×${c.uses}` : ''}`).join(', ')}`,
      );
  }
} else {
  const files = targets.flatMap((t) => walk(t)).filter((f) => EXT.test(f) && !P.dirs.some((d) => relative(d, f).split('/')[0] !== '..'));
  const used = new Map<string, number>(),
    variants: { at: string; local: string; piece: string; why: string }[] = [],
    raw: { at: string; element: string; piece: string }[] = [],
    deprecated: { at: string; piece: string; replacement: string }[] = [],
    experimental = new Set<string>();
  for (const file of files) {
    const text = readFileSync(file, 'utf8'),
      rel = relative('.', file);
    text.split('\n').forEach((line, i) => {
      for (const m of line.matchAll(/<([A-Z]\w*)/g)) {
        const piece = catalog.get(m[1]);
        if (!piece) continue;
        used.set(m[1], (used.get(m[1]) ?? 0) + 1);
        if (piece.status === 'deprecated') deprecated.push({ at: `${rel}:${i + 1}`, piece: m[1], replacement: piece.replacement });
        if (piece.status === 'experimental') experimental.add(m[1]);
      }
    });
    const decls = [...text.matchAll(/(?:^|\n)\s*(?:export\s+)?(?:default\s+)?(?:function|const)\s+([A-Z]\w*)\s*(?:=|\()/g)].filter((m) =>
      PASCAL.test(m[1]),
    );
    decls.forEach((m, k) => {
      const local = m[1];
      // A component that renders the piece composes it: it is a use, not a variant of it.
      const body = text.slice(m.index, decls[k + 1]?.index ?? text.length);
      const renders = (piece: string) => new RegExp(`<${piece}\\b`).test(body);
      if (catalog.has(local)) {
        variants.push({ at: rel, local, piece: local, why: 'same name as a catalog piece' });
        return;
      }
      const piece = names.find((n) => n.length > 3 && local.endsWith(n) && local !== n);
      if (piece) {
        if (!renders(piece)) variants.push({ at: rel, local, piece, why: `ends with «${piece}»` });
      } else if (ROLE.test(local)) {
        const role = local.match(ROLE)![1];
        const kin = SYNONYMS[role] ?? [role];
        const same = names.filter((n) => kin.some((k) => n.endsWith(k)));
        if (same.length && !same.some(renders)) variants.push({ at: rel, local, piece: same.slice(0, 3).join(', '), why: `a «${role}» of its own` });
      }
    });
    const lines = text.split('\n');
    lines.forEach((line, i) => {
      for (const m of line.matchAll(/<(button|input|textarea|select|table|dialog)\b/g)) {
        const piece = RAW[m[1]];
        if (piece && catalog.has(piece)) raw.push({ at: `${rel}:${i + 1}`, element: m[1], piece });
      }
    });
  }
  const report = {
    catalog: catalog.size,
    files: files.length,
    used: Object.fromEntries(used),
    variants,
    raw,
    deprecated,
    experimental: [...experimental],
  };
  if (args.includes('--json')) console.log(JSON.stringify(report));
  else {
    console.log(
      `# Pieces\n\n${files.length} files against ${catalog.size} catalog components.\n\n| Kind | Total |\n|---|---|\n| Catalog pieces used | ${used.size} |\n| Local components that look like a catalog piece | ${variants.length} |\n| Raw elements where the catalog has the piece | ${raw.length} |\n| Uses of a deprecated piece | ${deprecated.length} |\n| Experimental pieces used | ${experimental.size} |`,
    );
    if (used.size)
      console.log(
        `\n## Used\n\n${[...used]
          .sort((a, b) => b[1] - a[1])
          .map(([n, c]) => `\`${n}\` ×${c}`)
          .join(', ')}`,
      );
    if (variants.length) {
      console.log('\n## Local variants: use the catalog piece, or say why none fits\n');
      for (const v of variants) console.log(`- \`${v.at}\`: \`${v.local}\` → \`${v.piece}\` (${v.why})`);
    }
    if (deprecated.length) {
      console.log('\n## Deprecated pieces: move to the replacement\n');
      for (const d of deprecated.slice(0, 40)) console.log(`- \`${d.at}\`: \`<${d.piece}>\`${d.replacement ? ` → ${d.replacement}` : ''}`);
    }
    if (experimental.size)
      console.log(`\n## Experimental pieces used\n\n${[...experimental].map((n) => `\`${n}\``).join(', ')}: they may change without a major.`);
    if (raw.length) {
      console.log('\n## Raw elements\n');
      for (const r of raw.slice(0, 40)) console.log(`- \`${r.at}\`: \`<${r.element}>\` → \`<${r.piece}>\``);
    }
  }
}
