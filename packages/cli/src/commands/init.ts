// `pedd init`: a folder taken to a project (modules/workspace/init.md), and the human clock installed.
import { resolve } from 'node:path';
import { installClock } from '../clock.js';
import { init, reportText } from '../init.js';
import type { Command, Io } from './command.js';
import { green, options, yellow } from './command.js';

async function initCmd(args: string[], io: Io): Promise<number> {
  const { opts } = options(args, ['project', 'language', 'locales', 'root'], ['yes', 'json', 'dry-run', 'allow-dirty']);
  const now = new Date();
  const report = await init(
    {
      root: resolve(io.cwd, opts.root || '.'),
      now,
      yes: opts.yes || opts.json,
      dryRun: opts['dry-run'],
      allowDirty: opts['allow-dirty'],
      project: opts.project,
      language: opts.language,
      locales: opts.locales
        ? String(opts.locales)
            .split(',')
            .map((x) => x.trim())
            .filter(Boolean)
        : undefined,
    },
    io.ask ?? null,
  );
  // The human clock (modules/workspace, the human clock): in every project, on OpenPEDD already too.
  const clock = installClock(resolve(io.cwd, opts.root || '.'), { dryRun: Boolean(opts['dry-run']), now });
  if (opts.json) {
    io.out(JSON.stringify({ ...report, clock }, null, 2));
    return 0;
  }
  for (const line of reportText(report)) io.out(line);
  io.out(`\nThe human clock${opts['dry-run'] ? ' (dry run: nothing written)' : ''}:`);
  for (const d of clock)
    io.out(
      `  ${d.what === 'already there' ? green('✓') : yellow(opts['dry-run'] ? '~' : '+')} ${d.path}: ${d.what}${d.backup ? ` · backup in ${d.backup}` : ''}`,
    );
  io.out('  Each message a person types appends its time, never its words, to .pedd/trace/events.jsonl. Commit these files.');
  return 0;
}

export const initCommand: Command = {
  name: 'init',
  usage: `  pedd init [--yes] [--json] [--dry-run] [--allow-dirty] [--project <name>] [--language <code>]
            [--locales es,pt] [--root <dir>]
      Takes a folder to a project ready for specify or map (modules/workspace/init.md): an empty one
      gets the whole template, a running product only the spec's part, its own files kept. Writes only
      what is missing, the agents' block between its markers after a backup, and .pedd/manifest.json.
      --dry-run prints each file and its difference; --yes takes the proposals; --json prints the report.
      It installs the human clock too: the UserPromptSubmit hook in .claude/settings.json,
      .pedd/hooks/human.mjs and the union merge for .pedd/trace/events.jsonl.`,
  run: initCmd,
};
