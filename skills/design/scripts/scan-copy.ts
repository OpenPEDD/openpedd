#!/usr/bin/env node
// Reads the base locale's messages (English, DEC-21) for interface copy that leaves a person guessing:
// generic actions ("OK", "Submit", "Click here"), errors that say nothing or blame, a number before a
// plural with no plural rule, strings built by concatenation, mixed capitalization, mixed ellipses,
// and names the Glossary no longer uses, in every language. Missing, unused or malformed keys are plan's
// check, not this. An old name whose `Applies to` is `always` fails: the exit code is 1 (DEC-67).
// It measures; it decides nothing: each hit is a candidate the agent reads in context. Zero
// dependencies, Node 22.18+.
//
//   node scan-copy.ts <messages.json | dir> [--glossary <spec>/foundations/glossary.md] [--names A,B] [--json]
//
// A directory is read for its `en.json`, `en/*.json` or `*.en.json`; for old names, every locale's too
// (`es.json`, `es/*.json`, `*.es.json`). Keys are flattened with dots.
// Each message is parsed as ICU MessageFormat: a plural or select is read through its `other` branch,
// and a number before a plural noun is a hit only when the argument is a count with no plural rule.
// The Glossary's names, and --names, are proper nouns: they never decide capitalization.
// Source: OpenPEDD design skill, references/copy.md, RULE-33 v1.0, MKT-23 v1.0.
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { basename, join } from 'node:path';

const args = process.argv.slice(2);
const opt = (name: string) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : undefined;
};
const list = (s: string | undefined) =>
  (s ?? '')
    .split(',')
    .map((x) => x.trim())
    .filter(Boolean);
const target = args.find((a, i) => !a.startsWith('--') && !['--glossary', '--names'].includes(args[i - 1]));
if (!target) {
  console.error('usage: node scan-copy.ts <messages.json | dir> [--glossary <path>] [--json]');
  process.exit(2);
}

const files: string[] = [],
  others: string[] = [];
const LOCALE = /^[a-z]{2}(-[A-Z]{2})?$/;
if (statSync(target).isDirectory()) {
  (function walk(dir: string) {
    for (const name of readdirSync(dir).sort()) {
      if (name === 'node_modules' || name.startsWith('.')) continue;
      const full = join(dir, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (/(^|[./])en\.json$/.test(name) || (basename(dir) === 'en' && name.endsWith('.json'))) files.push(full);
      else if (name.endsWith('.json') && (LOCALE.test(name.slice(0, -5).split('.').pop()!) || LOCALE.test(basename(dir)))) others.push(full);
    }
  })(target);
} else files.push(target);
if (!files.length) {
  console.error(`not run: no English messages (en.json, en/*.json, *.en.json) under ${target}`);
  process.exit(3);
}

interface Message {
  key: string;
  text: string;
  file: string;
}
type Hit = Message & { why?: string };
const messages: Message[] = [],
  otherMessages: Message[] = [];
const flatten = (obj: Record<string, unknown>, prefix: string, file: string, into = messages) => {
  for (const [k, v] of Object.entries(obj)) {
    const key = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object') flatten(v as Record<string, unknown>, key, file, into);
    else if (typeof v === 'string') into.push({ key, text: v, file });
  }
};
for (const f of files) flatten(JSON.parse(readFileSync(f, 'utf8')), '', f);
for (const f of others) {
  try {
    flatten(JSON.parse(readFileSync(f, 'utf8')), '', f, otherMessages);
  } catch {
    /* not messages */
  }
}

// Old names from the Glossary's "Names no longer used" table: | Old name | Now | Applies to |, the last
// `always` or the one thing the name no longer names; with no such column, not `always`. Its other tables'
// first column: the product's names, proper nouns for capitalization.
const oldNames: { name: string; now: string; always: boolean; appliesTo: string }[] = [],
  properNames = new Set(list(opt('names')));
const glossary = opt('glossary');
const notes: string[] = [];
if (glossary && !existsSync(glossary)) notes.push(`old names not checked: no Glossary at ${glossary}`);
else if (glossary) {
  const text = readFileSync(glossary, 'utf8');
  const [current, section] = text.split(/^## Names no longer used/m);
  if (section === undefined) notes.push('old names not checked: the Glossary has no «Names no longer used» section');
  let applies = -1;
  for (const line of (section ?? '').split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 4 || /^-+$/.test(cells[1])) continue;
    if (/^old name$/i.test(cells[1])) {
      applies = cells.findIndex((c) => /^applies to$/i.test(c));
      continue;
    }
    const always = applies > 0 && /^`?always`?$/i.test(cells[applies] ?? '');
    for (const name of cells[1].replace(/`/g, '').split(/\s*·\s*|,\s*/))
      if (name && name.length > 2)
        oldNames.push({ name, now: cells[2].replace(/`/g, ''), always, appliesTo: applies > 0 ? cells[applies].replace(/`/g, '') : '' });
  }
  for (const line of current.split('\n')) {
    const cell = line.split('|')[1]?.trim();
    if (!cell || /^-+$|^name$/i.test(cell)) continue;
    for (const name of cell.replace(/[`*]/g, '').split(/\s*·\s*|,\s*/))
      for (const w of name.split(/\s+/)) if (/^[A-Z][a-z]/.test(w)) properNames.add(w);
  }
}

// ICU MessageFormat, enough to read a message: literal text, {arg}, {arg, type}, {arg, plural|select|
// selectordinal, key {…} …}, '' and '{…}' quoting. Returns the text a person reads (each argument as
// X, each plural or select through its `other` branch), the simple arguments with the word after each,
// and what is malformed.
function parseIcu(src: string) {
  let i = 0;
  const simple: { name: string; type: string | null; after: string; before: string }[] = [],
    problems: string[] = [];
  const text = (inPlural: boolean): string => {
    let out = '';
    while (i < src.length) {
      const c = src[i];
      if (c === "'" && src[i + 1] === "'") {
        out += "'";
        i += 2;
        continue;
      }
      if (c === "'" && /[{}#|]/.test(src[i + 1] ?? '')) {
        const j = src.indexOf("'", i + 1);
        out += src.slice(i + 1, j < 0 ? src.length : j);
        i = j < 0 ? src.length : j + 1;
        continue;
      }
      if (c === '}') return out;
      if (c === '#' && inPlural) {
        out += 'X';
        i++;
        continue;
      }
      if (c === '{') {
        i++;
        out += arg(out);
        continue;
      }
      out += c;
      i++;
    }
    return out;
  };
  const arg = (before: string): string => {
    const close = () => {
      while (i < src.length && src[i] !== '}') i++;
      i++;
    };
    const head = src.slice(i).match(/^\s*([\w.]+)\s*(?:,\s*(\w+)\s*)?(,)?/);
    if (!head) {
      problems.push('an argument with no name');
      close();
      return 'X';
    }
    i += head[0].length;
    const [, name, type] = head;
    if (!type || !['plural', 'select', 'selectordinal'].includes(type)) {
      close();
      const after = src.slice(i).match(/^\s+([A-Za-z]+)/)?.[1] ?? '';
      simple.push({ name, type: type ?? null, after, before });
      return 'X';
    }
    const branches: Record<string, string> = {};
    for (;;) {
      const key = src.slice(i).match(/^\s*(=?[\w-]+)\s*\{/);
      if (!key) break;
      i += key[0].length;
      branches[key[1]] = text(type !== 'select');
      i++; // the branch's }
    }
    const end = src.slice(i).match(/^\s*\}/);
    if (end) i += end[0].length;
    else problems.push(`${name}: unclosed ${type}`);
    if (!('other' in branches)) problems.push(`${name}: ${type} with no other`);
    return branches.other ?? Object.values(branches)[0] ?? 'X';
  };
  const read = text(false);
  if (i < src.length) problems.push('an unmatched }');
  return { read, simple, problems };
}

const words = (t: string) => t.trim().split(/\s+/).filter(Boolean);
const isAction = (key: string) => /(^|[._-])(button|btn|cta|action|submit|confirm|cancel|save|link)s?([._-]|$)/i.test(key);
const isError = (key: string, t: string) =>
  /(^|[._-])(error|errors|fail|failed|failure|invalid)([._-]|$)/i.test(key) || /^(error|oops|uh[- ]oh)\b/i.test(t);
const GENERIC = /^(ok|okay|submit|yes|no|click here|here|learn more|read more|more|go|continue|confirm|done|send|proceed)[.!]?$/i;
const NEXT_STEP =
  /\b(try|check|enter|use|choose|select|contact|make sure|add|remove|sign in|log in|refresh|reload|wait|retry|ask|update|change|upload|open|go to|call|email)\b/i;
const VAGUE =
  /^(an? )?(unknown |unexpected )?(error|something went wrong|invalid( input| value| data)?|oops|this field is required|required)( occurred| has occurred| happened)?[.!]*$/i;
const JARGON =
  /\b(illegal|fatal|exception|null|undefined|NaN|stack|payload|request failed|status code|error code|HTTP|500|404|403|401|abort(ed)?|execute|invalid)\b/i;
const BLAME = /\b(you (failed|forgot|didn't|did not|must|entered an? (invalid|wrong))|your (mistake|fault))\b/i;
// Only words of 4+ letters decide: Title Case needs two of them, all capitalized ("Download Resume");
// "Jump to the end" and "See the CV" have one or none, so they count as neither.
const significant = (t: string) => words(t).filter((x) => /^[A-Za-z]/.test(x) && x.length > 3 && !properNames.has(x.replace(/[^\w]/g, '')));
const titleCase = (t: string) => {
  const w = significant(t);
  return w.length >= 2 && w.every((x) => /^[A-Z]/.test(x));
};
const sentenceCase = (t: string) => {
  const w = words(t).filter((x) => /^[A-Za-z]/.test(x));
  return (
    w.length >= 2 &&
    /^[A-Z]/.test(w[0]) &&
    w
      .slice(1)
      .filter((x) => x.length > 3)
      .some((x) => /^[a-z]/.test(x))
  );
};
// An argument that holds a count: what needs a plural rule when a noun follows it.
const COUNT = /^(n|count|num|number|total|amount|qty|quantity|size|length)$|count$|total$|^num[A-Z_]/i;
const NOT_PLURAL =
  /^(is|has|was|does|this|its|his|us|yes|plus|minus|less|across|bonus|status|analysis|process|address|access|class|progress|success)$/i;

const hits: Record<string, Hit[]> = {
  generic: [],
  vagueError: [],
  noNextStep: [],
  jargon: [],
  blame: [],
  plural: [],
  icu: [],
  concatenation: [],
  oldNameAlways: [],
  oldName: [],
  exclamation: [],
};
const caps: { title: Message[]; sentence: Message[] } = { title: [], sentence: [] };
let dots = 0,
  ellipsis = 0;
for (const m of messages) {
  const icu = parseIcu(m.text),
    t = icu.read.trim(),
    item = { key: m.key, text: m.text, file: m.file };
  for (const p of icu.problems) hits.icu.push({ ...item, why: p });
  if (GENERIC.test(t) && (isAction(m.key) || /^(click here|here|learn more|read more)$/i.test(t))) hits.generic.push(item);
  if (/\b(click here|learn more|read more)\b/i.test(t) && !GENERIC.test(t)) hits.generic.push({ ...item, why: 'link text that says nothing alone' });
  if (isError(m.key, t)) {
    if (VAGUE.test(t)) hits.vagueError.push(item);
    else if (!NEXT_STEP.test(t)) hits.noNextStep.push(item);
    if (/!/.test(t)) hits.exclamation.push(item);
  }
  if (JARGON.test(t)) hits.jargon.push({ ...item, why: t.match(JARGON)![0] });
  if (BLAME.test(t)) hits.blame.push(item);
  for (const a of icu.simple)
    if ((a.type === 'number' || COUNT.test(a.name)) && /s$/.test(a.after) && a.after.length > 2 && !NOT_PLURAL.test(a.after))
      hits.plural.push({ ...item, why: `{${a.name}} ${a.after}` });
  if (/\(s\)/.test(t)) hits.plural.push({ ...item, why: '(s)' });
  if (/(^|[._-])(prefix|suffix|part\d*|start|end)$/i.test(m.key))
    hits.concatenation.push({ ...item, why: 'a sentence in pieces: one message with rich text (t.rich, <link>…</link>) instead' });
  else if (/^\s|\s$/.test(m.text)) hits.concatenation.push({ ...item, why: 'a space at an end: joined to another string' });
  if (t.length <= 48 && !/[.?!:]$/.test(t)) {
    if (titleCase(t)) caps.title.push(item);
    else if (sentenceCase(t)) caps.sentence.push(item);
  }
  if (t.includes('...')) dots++;
  if (t.includes('…')) ellipsis++;
}
// Old names, in every language: `always` fails; the rest is listed for a person to read in context.
for (const m of [...messages, ...otherMessages]) {
  const t = parseIcu(m.text).read;
  for (const o of oldNames)
    if (new RegExp(`(^|[^\\p{L}\\p{N}])${o.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}($|[^\\p{L}\\p{N}])`, 'iu').test(t))
      (o.always ? hits.oldNameAlways : hits.oldName).push({
        key: m.key,
        text: m.text,
        file: m.file,
        why: `"${o.name}" is now "${o.now}"${o.always ? '' : o.appliesTo ? `, when it names ${o.appliesTo}` : ''}`,
      });
}
if (hits.oldNameAlways.length) process.exitCode = 1;
const minority =
  caps.title.length && caps.sentence.length
    ? caps.title.length <= caps.sentence.length
      ? { style: 'Title Case', items: caps.title, other: caps.sentence.length }
      : { style: 'Sentence case', items: caps.sentence, other: caps.title.length }
    : null;
const report = {
  files,
  messages: messages.length,
  notes,
  hits,
  capitalization: { title: caps.title.length, sentence: caps.sentence.length, minority },
  ellipsis: { threeDots: dots, character: ellipsis },
};

// No process.exit after writing: piped stdout is flushed only when the process ends on its own.
if (args.includes('--json')) console.log(JSON.stringify(report, null, 2));
else printMarkdown();

function printMarkdown() {
  const LABEL: Record<string, string> = {
    generic: 'Actions and links that say nothing alone ("OK", "Submit", "Click here")',
    vagueError: 'Errors that say only that something failed',
    noNextStep: 'Errors with no next step for the person',
    jargon: 'System words a person does not use',
    blame: 'Copy that blames the person',
    plural: 'A number before a plural with no plural rule',
    icu: 'Messages ICU cannot read',
    concatenation: 'Strings built by joining pieces (spaces at the ends, prefix or suffix keys)',
    oldNameAlways: 'Names the Glossary no longer uses anywhere (fails)',
    oldName: 'Names the Glossary no longer uses for one thing: read each',
    exclamation: 'Exclamation marks in errors',
  };
  console.log(
    `# Copy scan\n\n${messages.length} English messages in ${files.length} file(s)${others.length ? `; old names also in ${others.length} file(s) of other languages` : ''}.${glossary ? '' : ' No --glossary: old names not checked.'}${notes.map((n) => ` Not run: ${n}.`).join('')}\n`,
  );
  console.log('| Kind | Total |\n|---|---|');
  for (const [k, v] of Object.entries(hits)) console.log(`| ${LABEL[k]} | ${v.length} |`);
  console.log(
    `| Labels in the minority capitalization | ${minority ? `${minority.items.length} in ${minority.style}, against ${minority.other}` : 0} |`,
  );
  console.log(`| Mixed ellipses ("..." and "…") | ${dots && ellipsis ? `${dots} and ${ellipsis}` : 0} |`);
  for (const [k, v] of Object.entries(hits)) {
    if (!v.length) continue;
    console.log(`\n## ${LABEL[k]}\n`);
    for (const h of v.slice(0, 30)) console.log(`- \`${h.key}\` (${h.file}): "${h.text}"${h.why ? ` (${h.why})` : ''}`);
    if (v.length > 30) console.log(`- … ${v.length - 30} more (use --json)`);
  }
  if (minority) {
    console.log(`\n## Labels in ${minority.style}, the minority\n`);
    for (const h of minority.items.slice(0, 30)) console.log(`- \`${h.key}\` (${h.file}): "${h.text}"`);
  }
}
