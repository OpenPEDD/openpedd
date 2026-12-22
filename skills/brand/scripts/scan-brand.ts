#!/usr/bin/env node
// Lists every place a product's brand reaches in its code, the audit of a rebrand (the brand,
// DEC-45): icons and manifests, the head tags that name them (theme color, share image), logo files
// and logo components, fonts (files, @font-face, next/font, Google Fonts, Adobe Fonts), the brand's
// colors written outside token files, the product's name spelled another way, email templates, and
// documents. It measures; it decides nothing. Zero dependencies, Node 22.18+.
//
//   node scan-brand.ts <dir>... [--name "<the product's name>"] [--brand <packages/brand>]
//                       [--color <hex>]... [--json]
//
// --brand reads its tokens/ for the brand's colors; --color adds one (an old brand's, in a rebrand).
// Source: OpenPEDD spec The brand v1.2 (a rebrand), Brand Guidelines v1.1, DEC-45 v1.0, MKT-33 v1.0.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';

/** One place the brand reaches: where, and what is there. */
interface Item {
  at: string;
  value: string;
}
/** A node of a DTCG token file, as read for its colors. */
interface TokenNode {
  $value?: any; // a string, or an object with a hex
  [key: string]: unknown;
}

const args = process.argv.slice(2);
const opt = (name: string): string | undefined => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const many = (name: string): string[] => args.flatMap((a, i) => (a === `--${name}` ? [args[i + 1]] : []));
const VALUED = new Set(['--name', '--brand', '--color']);
const roots = args.filter((a, i) => !a.startsWith('--') && !VALUED.has(args[i - 1]));
if (!roots.length) {
  console.error('usage: node scan-brand.ts <dir>... [--name "<name>"] [--brand <packages/brand>] [--color <hex>]... [--json]');
  process.exit(2);
}
const missing = roots.filter((r) => !existsSync(r));
if (missing.length) {
  console.error(`not run: no such folder: ${missing.join(', ')}`);
  process.exit(2);
}

const SKIP_DIRS = new Set(['node_modules', '.git', '.next', 'dist', 'build', 'out', 'coverage', 'storybook-static', '.turbo', '.pedd']);
const TEXT = /\.(tsx|jsx|ts|js|mjs|cjs|vue|svelte|astro|html|css|scss|less|json|webmanifest|md|mdx|mjml|hbs|txt|yaml|yml)$/i;
const files: { full: string; size: number }[] = [];
const walk = (dir: string): void => {
  for (const name of readdirSync(dir).sort()) {
    if (SKIP_DIRS.has(name)) continue;
    const full = join(dir, name),
      st = statSync(full);
    if (st.isDirectory()) walk(full);
    else files.push({ full, size: st.size });
  }
};
for (const r of roots) statSync(r).isDirectory() ? walk(r) : files.push({ full: r, size: statSync(r).size });
const rel = (p: string): string => relative(process.cwd(), p).split(sep).join('/');

const found: Record<string, Item[]> = { icons: [], head: [], logos: [], fonts: [], colors: [], name: [], email: [], documents: [] };
const add = (k: string, at: string, value: string) => found[k].push({ at, value });

// The brand's colors: from packages/brand's tokens, and any given.
const brandColors = new Set(many('color').map((c) => c.toLowerCase()));
const BRAND = opt('brand');
if (BRAND && existsSync(join(BRAND, 'tokens'))) {
  const take = (o: TokenNode): void => {
    if (!o || typeof o !== 'object') return;
    if (typeof o.$value === 'string' && /^#[0-9a-f]{6}$/i.test(o.$value)) brandColors.add(o.$value.toLowerCase());
    else if (o.$value?.hex) brandColors.add(String(o.$value.hex).toLowerCase());
    for (const [k, v] of Object.entries(o)) if (!k.startsWith('$')) take(v as TokenNode);
  };
  for (const n of readdirSync(join(BRAND, 'tokens')).filter((n) => n.endsWith('.json'))) {
    try {
      take(JSON.parse(readFileSync(join(BRAND, 'tokens', n), 'utf8')));
    } catch {
      /* not JSON */
    }
  }
}
const brandDir = BRAND ? rel(BRAND) : null;

// The name, spelled another way: same letters, other case, spacing or joining.
const NAME = opt('name');
const nameRe = NAME
  ? new RegExp(
      NAME.split(/\s+/)
        .map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'))
        .join('[\\s_-]*'),
      'gi',
    )
  : null;

for (const { full, size } of files) {
  const path = rel(full),
    name = basename(full),
    lower = name.toLowerCase();
  if (
    /^(favicon\.ico|icon\.(svg|png|ico|jpg)|apple-(touch-)?icon.*\.png|apple-icon\.(png|jpg)|(site|manifest)\.(webmanifest|json)|manifest\.webmanifest|(opengraph|twitter)-image\.[a-z]+|android-chrome-.*\.png|mstile-.*\.png|safari-pinned-tab\.svg)$/i.test(
      name,
    )
  )
    add('icons', path, name);
  if (/(logo|wordmark|logomark|brandmark|brand-mark)/i.test(lower) && /\.(svg|png|jpe?g|webp|gif|pdf|ai|eps)$/i.test(lower)) add('logos', path, name);
  if (/\.(woff2?|ttf|otf|eot)$/i.test(lower)) add('fonts', path, `file ${name}`);
  if (/\.(pdf|pptx?|docx?|key|ai|eps|psd|sketch|indd)$/i.test(lower) && !/(logo|wordmark)/i.test(lower)) add('documents', path, name);
  if (/(^|\/)(emails?|mail-templates?)\//i.test(path) || /\.email\.(tsx|jsx|html)$|\.mjml$/i.test(lower)) add('email', path, name);
  if (!TEXT.test(name) || size > 1_000_000) continue;
  const text = readFileSync(full, 'utf8');
  const lines = text.split('\n');
  const tokenFile = /token|theme/i.test(path) || (brandDir && path.startsWith(brandDir));
  lines.forEach((line, i) => {
    const at = `${path}:${i + 1}`;
    if (
      /rel=["'](icon|shortcut icon|apple-touch-icon|mask-icon|manifest)["']|name=["']theme-color["']|property=["']og:image|name=["']twitter:image|\bthemeColor\s*:|\bopenGraph\s*:|\bicons\s*:\s*[{[]/.test(
        line,
      )
    )
      add('head', at, line.trim().slice(0, 120));
    if (/\b(function|const|class)\s+\w*Logo\w*\b|<\w*Logo\w*[\s/>]/.test(line) && /\.(tsx|jsx|vue|svelte|astro)$/.test(name))
      add('logos', at, line.trim().slice(0, 100));
    if (/@font-face/.test(line)) add('fonts', at, '@font-face');
    const nf = line.match(/import\s*\{([^}]+)\}\s*from\s*["']next\/font\/(google|local)["']/);
    if (nf) add('fonts', at, `next/font/${nf[2]}: ${nf[1].trim()}`);
    if (/fonts\.googleapis\.com|fonts\.gstatic\.com/.test(line)) add('fonts', at, "Google Fonts from Google's servers (self-host for privacy)");
    if (/use\.typekit\.net|p\.typekit\.net/.test(line)) add('fonts', at, 'Adobe Fonts: may not be self-hosted, ends with the subscription');
    if (brandColors.size && !tokenFile)
      for (const m of line.matchAll(/#[0-9a-fA-F]{6}\b/g)) if (brandColors.has(m[0].toLowerCase())) add('colors', at, m[0]);
    if (nameRe) for (const m of line.matchAll(nameRe)) if (m[0] !== NAME) add('name', at, m[0]);
    if (/from\s+["']@react-email\//.test(line)) add('email', at, 'react-email');
  });
}

const LABEL: Record<string, string> = {
  icons: 'Icons, manifests and share images',
  head: 'Head tags and metadata that name them',
  logos: 'Logo files and logo components',
  fonts: 'Fonts',
  colors: "The brand's colors written outside token files",
  name: `The name spelled other than "${NAME ?? ''}"`,
  email: 'Email templates',
  documents: 'Documents and design files',
};
if (args.includes('--json'))
  console.log(
    JSON.stringify(
      {
        roots,
        files: files.length,
        colors: [...brandColors],
        found: Object.fromEntries(Object.entries(found).map(([k, v]) => [k, { total: v.length, items: v }])),
      },
      null,
      2,
    ),
  );
else {
  console.log(
    `# Where the brand reaches: ${roots.join(', ')}\n\n${files.length} files read.${brandColors.size ? ` Brand colors: ${[...brandColors].join(', ')}.` : ' No brand colors given (--brand or --color): colors not scanned.'}${NAME ? '' : ' No --name: spellings not scanned.'}\n`,
  );
  console.log('| Touchpoint | Found |\n|---|---|');
  for (const [k, v] of Object.entries(found)) console.log(`| ${LABEL[k]} | ${v.length} |`);
  for (const [k, v] of Object.entries(found)) {
    if (!v.length) continue;
    console.log(`\n## ${LABEL[k]}\n`);
    for (const x of v.slice(0, 60)) console.log(`- \`${x.at}\` ${x.value.replace(/`/g, "'")}`);
    if (v.length > 60) console.log(`- … ${v.length - 60} more (use --json)`);
  }
  console.log('\nEach row of an audit is one of these, marked keep, change or remove.');
}
