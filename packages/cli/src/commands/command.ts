// What every command of `pedd` shares: where it runs, how it reads its options, and its colors.
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import type { Ask } from '../init.js';
import { UsageError } from '../lib/errors.js';
import { gitOut } from '../lib/git.js';

/** Where a command runs and where it writes: the package's one entry, `main(argv, io)`. */
export interface Io {
  /** The directory the command runs in. */
  cwd: string;
  /** A line of output. */
  out: (line: string) => void;
  /** A line of error. */
  err: (line: string) => void;
  /** Asks a person one question; without it, a command takes its proposals (pedd init). */
  ask?: Ask;
}

/** A command of `pedd`: its name, its lines in `pedd help`, and what it runs, which returns an exit code. */
export interface Command {
  name: string;
  usage: string;
  run: (args: string[], io: Io) => number | Promise<number>;
}

export const red = (s: string) => `\x1b[31m${s}\x1b[0m`,
  yellow = (s: string) => `\x1b[33m${s}\x1b[0m`,
  green = (s: string) => `\x1b[32m${s}\x1b[0m`;

type Options<S extends string, B extends string> = { [K in S]?: string } & { [K in B]?: boolean };

/** A command's `--flag value` (each of `strings`) and `--flag` (each of `booleans`) options, and the other arguments. */
export function options<S extends string = never, B extends string = never>(
  args: string[],
  strings: readonly S[],
  booleans: readonly B[] = [],
): { opts: Options<S, B>; rest: string[] } {
  const spec = Object.fromEntries([...strings.map((k) => [k, { type: 'string' }]), ...booleans.map((k) => [k, { type: 'boolean' }])]);
  try {
    const { values, positionals } = parseArgs({ args, options: spec, strict: true, allowPositionals: true });
    return { opts: values as Options<S, B>, rest: positionals };
  } catch (e) {
    throw new UsageError(`${(e as Error).message}. pedd help lists the options.`);
  }
}

/** The project's root: --root, else the git top level of cwd, else cwd. */
export function projectRoot(cwd: string, opts: { root?: string }): string {
  if (opts.root) return resolve(cwd, opts.root);
  return gitOut(cwd, ['rev-parse', '--show-toplevel'])?.trim() || cwd;
}
