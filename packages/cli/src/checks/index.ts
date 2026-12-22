// pedd check: the spec checks, on the model @openpedd/reader gives (DEC-26). Each check is a file of
// checks/ with its name and what it looks for; this one runs them in order.
import type { Loose, Spec } from '@openpedd/reader';
import type { Affected } from '../affected.js';
import type { LockedTest } from '../lock.js';
import { business } from './business.js';
import { commits } from './commits.js';
import { complete } from './complete.js';
import { coverage } from './coverage.js';
import { criteria } from './criteria.js';
import { diagrams } from './diagrams.js';
import { frontmatter } from './frontmatter.js';
import { items } from './items.js';
import { links } from './links.js';
import { locked } from './locked.js';
import { loose } from './loose.js';
import { repeated } from './repeated.js';
import { rules } from './rules.js';
import { screens } from './screens.js';
import { size } from './size.js';
import { status } from './status.js';
import { team } from './team.js';
import { useCases } from './use-cases.js';

export type { LockedTest } from '../lock.js';
export { criterionIds, hashOf, isTestFile, LOCK, lockTests, readLock, readTests, testFiles } from '../lock.js';
export { COMMIT_TYPES, isCommitTitle } from './commits.js';
export { looseKey } from './loose.js';
export { GLOSS_WORDS } from './repeated.js';
export { SCREEN_MAP } from './screens.js';
export { budgetOf, tokens } from './size.js';

/** One thing a check found. `loose` carries the loose item it came from. */
export interface Finding {
  path: string;
  line?: number;
  message: string;
  loose?: Loose;
}
export interface CheckResult {
  name: string;
  failures: Finding[];
  warnings: Finding[];
}

/** For `loose`: the loose items of the working tree and of the base, and the paths changed against it. */
export interface LooseInput {
  now: Loose[];
  base: Loose[] | null;
  changed?: Set<string> | null;
}

export interface CheckOptions {
  root?: string;
  spec?: string;
  budgets?: Record<string, number>;
  before?: (path: string) => string | null | undefined;
  only?: string[];
  loose?: LooseInput | null;
  /** workspace.yaml's `team`, as parsed; for `team`. */
  team?: unknown;
  /** For `items`: the keys of the items the code holds, from workspace.yaml's `views`. */
  inCode?: string[];
  /** For `complete`: the locales a glossary has a column for. */
  locales?: string[];
  /** For `criteria` and `complete`: the text of each test file of the code; null skips what reads them. */
  tests?: string[] | null;
  /** For `locked`: each line of tests.lock with the file's hash now (null: the file is gone); null skips the check. */
  locked?: LockedTest[] | null;
  /** For `coverage`: what the branch changed since it left the base; null skips the check. */
  affected?: Affected | null;
  /** For `commits`: the commits the change adds, merges aside; null skips the check. */
  commits?: CommitTitle[] | null;
}

/** A commit and its title. */
export interface CommitTitle {
  sha: string;
  title: string;
}

/** What each check is handed. */
export interface Context {
  root: string;
  spec: string;
  budgets: Record<string, number>;
  before: (path: string) => string | null | undefined;
  loose: LooseInput | null;
  tests: string[] | null;
  locked: LockedTest[] | null;
  team: unknown;
  commits: CommitTitle[] | null;
  affected: Affected | null;
  locales: string[];
  inCode: string[];
}

/** One check: its name, what it looks for, and how it runs on a model. */
export interface Check {
  name: string;
  summary: string;
  run(model: Spec, ctx: Context): { failures: Finding[]; warnings: Finding[] };
}

/** Every check, in the order they run and print. */
export const ALL: Check[] = [
  frontmatter,
  links,
  size,
  status,
  criteria,
  locked,
  diagrams,
  screens,
  items,
  business,
  useCases,
  rules,
  repeated,
  complete,
  coverage,
  loose,
  team,
  commits,
];

export const CHECKS = ALL.map((c) => c.name);

/**
 * Runs the checks on a model.
 *
 * @param opts.root     the working tree, for link targets that are not text files.
 * @param opts.spec     the spec's folder.
 * @param opts.budgets  workspace.yaml's `budgets`.
 * @param opts.before   path → its text at the commit to compare against, or null; for `size`.
 * @param opts.only     the checks to run; every one by default.
 * @param opts.team     for `team`: workspace.yaml's `team`, as parsed.
 * @param opts.inCode   for `items`: the keys of the items the code holds.
 * @param opts.commits  for `commits`: the commits the change adds, merges aside.
 * @param opts.loose    for `loose`: { now, base, changed }, the loose items of the working tree and of the
 *                      base (null when there is none), and the paths changed against it.
 */
export function runChecks(
  model: Spec,
  {
    root,
    spec = 'spec',
    budgets = {},
    before = () => null,
    only = CHECKS,
    loose = null,
    tests = null,
    locked = null,
    team = null,
    commits = null,
    affected = null,
    locales = [],
    inCode = [],
  }: CheckOptions = {},
): CheckResult[] {
  return only.map((name) => {
    const check = ALL.find((c) => c.name === name);
    if (!check) throw new Error(`unknown check "${name}": ${CHECKS.join(', ')}`);
    return {
      name,
      ...check.run(model, { root: root as string, spec, budgets, before, loose, tests, locked, team, commits, affected, locales, inCode }),
    };
  });
}
