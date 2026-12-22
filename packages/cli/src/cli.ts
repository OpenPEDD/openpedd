// `pedd`: the command named first, found in commands/, run with the rest. Each returns an exit code.
import type { Io } from './commands/command.js';
import { red } from './commands/command.js';
import { COMMANDS } from './commands/index.js';
import { PeddError } from './lib/errors.js';
import { VERSION } from './lib/version.js';

export type { Command, Io } from './commands/command.js';
export { UsageError } from './lib/errors.js';

/** The commands the spec names (capabilities.md, CLI) that this version does not build, and why. */
export const NOT_BUILT: Record<string, string> = {
  doctor: 'needs the stack detection and the baseline gaps (modules/workspace)',
  update: 'needs the manifest pedd init writes (.pedd/manifest.json)',
  status: 'needs the requirements by status and the criteria with their tests (modules/trace)',
};

/** The commands the framework no longer has (DEC-49), and what does their work now. */
export const REMOVED: Record<string, string> = {
  index: 'no spec graph: pedd check and pedd view read the spec directly',
  trace: 'each criterion has a test named with its ID; pedd check finds the ones with none',
  impact: 'search the code and the spec for the IDs a change touches',
  sweep: 'specify asks its questions in its own session',
  records: 'the pull request is the record: its Spec section lists every spec edit',
  weigh: 'deltas and their weights are gone: each spec edit is listed in the pull request',
  overlap: 'one branch and one pull request per change; git shows conflicts',
  sync: 'merge the base into the change branch',
  land: 'merge pull requests in the order they are approved',
  adopt: 'start a running product with specify --map',
  launch: 'publish is optional; turn a flag on in its tool',
  judges: 'the judges are measured by their rounds, in the process metrics',
  workspace: 'one repository; several only when a part must be apart',
};

const HELP = `pedd ${VERSION}

${COMMANDS.map((c) => c.usage).join('\n\n')}

  pedd version · pedd help

Not built yet: ${Object.keys(NOT_BUILT).join(', ')}. Run one for why.`;

export async function main(argv: string[], io: Io): Promise<number> {
  const [command, ...args] = argv;
  try {
    const c = COMMANDS.find((x) => x.name === command);
    if (c) return await c.run(args, io);
    switch (command) {
      case 'version':
      case '--version':
        io.out(VERSION);
        return 0;
      case undefined:
      case 'help':
      case '--help':
        io.out(HELP);
        return 0;
      default:
        if (REMOVED[command]) {
          io.err(`pedd ${command} is gone (DEC-49): ${REMOVED[command]}.`);
          return 2;
        }
        if (NOT_BUILT[command]) {
          io.err(`pedd ${command} is not built yet: ${NOT_BUILT[command]}.`);
          return 3;
        }
        io.err(`pedd: unknown command "${command}". pedd help lists them.`);
        return 2;
    }
  } catch (e) {
    if (!(e instanceof PeddError)) throw e;
    io.err(red(`✗ ${e.message}`));
    return e.code;
  }
}
