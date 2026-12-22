// `pedd draft`: the tables of the entities that have none, or the entity of each table that is none (DEC-73).
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { draftEntities, draftTables, readSpec } from '@openpedd/reader';
import { readFiles } from '@openpedd/reader/files';
import { UsageError } from '../lib/errors.js';
import { readWorkspace } from '../lib/workspace.js';
import { viewSources } from '../sources.js';
import type { Command, Io } from './command.js';
import { green, options, projectRoot, yellow } from './command.js';

function draft(args: string[], { cwd, out, err }: Io): number {
  const { opts, rest } = options(args, ['root'], ['write']);
  const [what, ...names] = rest;
  if (what !== 'tables' && what !== 'entities') throw new UsageError('pedd draft tables [ENT-nn …] or pedd draft entities [<table> …]');
  if (what === 'tables' && opts.write)
    throw new UsageError('pedd draft tables only prints: a person takes it to the schema. --write is for entities.');
  const root = projectRoot(cwd, opts);
  const ws = readWorkspace(root);
  const files = readFiles(root);
  const model = readSpec(files, { root: ws.spec });
  const sources = viewSources(root, ws, files);
  // What it could not decide goes apart from the draft, so that the draft can be sent to a file.
  const tell = (left: string[]) => {
    for (const s of left) err(yellow(`! ${s}`));
  };
  if (what === 'tables') {
    const d = draftTables(
      model,
      sources,
      names.map((n) => n.toUpperCase()),
    );
    if (d.text) out(d.text.trimEnd());
    else err(green('✓ Every entity that is stored has its table'));
    tell(d.left);
    return 0;
  }
  if (!ws.data.views?.['data-model'])
    throw new UsageError('pedd draft entities reads the tables `views.data-model` of workspace.yaml names, and it names none.');
  const d = draftEntities(model, sources, { names, today: new Date().toISOString().slice(0, 10) });
  if (!d.files.size) err(green('✓ Every table is an entity, a join or `system`'));
  for (const [path, text] of d.files) {
    if (!opts.write) out(`<!-- ${path} -->\n${text}`);
    else if (existsSync(join(root, path))) err(yellow(`! ${path} is there already: kept as it is`));
    else {
      mkdirSync(dirname(join(root, path)), { recursive: true });
      writeFileSync(join(root, path), text);
      out(`${green('✓')} ${path}`);
    }
  }
  if (d.files.size) tell([...d.left, "One that only the system needs is no entity: comment its table 'system' and drop its draft"]);
  else tell(d.left);
  return 0;
}

export const draftCommand: Command = {
  name: 'draft',
  usage: `  pedd draft tables [ENT-nn …] [--root <dir>]
      The table of each entity that has none, in the project's ORM, printed for a person to review: its types,
      its keys and its values. It writes nothing in the code.
  pedd draft entities [<table> …] [--write] [--root <dir>]
      The other way: the entity of each table that is none, its fields read from the columns and what the code
      cannot say marked *To write*. --write leaves each in its file; one that is there is never touched.`,
  run: draft,
};
