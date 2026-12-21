// pedd check: the spec checks, on the model @openpedd/reader gives (DEC-26). Each check is a file of
// checks/ with its name and what it looks for; this one runs them in order.
import type { Loose, Spec } from '@openpedd/reader';
import { business } from './checks/business.js';
import { commits } from './checks/commits.js';
import { criteria } from './checks/criteria.js';
import { diagrams } from './checks/diagrams.js';
import { frontmatter } from './checks/frontmatter.js';
import { items } from './checks/items.js';
import { links } from './checks/links.js';
import { locked } from './checks/locked.js';
import { loose } from './checks/loose.js';
import { repeated } from './checks/repeated.js';
import { rules } from './checks/rules.js';
import { screens } from './checks/screens.js';
import { size } from './checks/size.js';
import { status } from './checks/status.js';
import { team } from './checks/team.js';
import { useCases } from './checks/use-cases.js';
import type { LockedTest } from './lock.js';

export { COMMIT_TYPES, isCommitTitle } from './checks/commits.js';
export { looseKey } from './checks/loose.js';
export { GLOSS_WORDS } from './checks/repeated.js';
export { SCREEN_MAP } from './checks/screens.js';
export { budgetOf, tokens } from './checks/size.js';
export type { LockedTest } from './lock.js';
export { criterionIds, hashOf, isTestFile, LOCK, lockTests, readLock, readTests, testFiles } from './lock.js';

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
  /** For `criteria`: the text of each test file of the code; null skips the check. */
  tests?: string[] | null;
  /** For `locked`: each line of tests.lock with the file's hash now (null: the file is gone); null skips the check. */
  locked?: LockedTest[] | null;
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
    inCode = [],
  }: CheckOptions = {},
): CheckResult[] {
  return only.map((name) => {
    const check = ALL.find((c) => c.name === name);
    if (!check) throw new Error(`unknown check "${name}": ${CHECKS.join(', ')}`);
    return { name, ...check.run(model, { root: root as string, spec, budgets, before, loose, tests, locked, team, commits, inCode }) };
  });
}
