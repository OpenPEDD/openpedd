// The names of work branches (ARCH-06): each kind's pattern from `branches` in workspace.yaml, filled
// to cut a branch and read back to check one.

/** The prefix of a change branch by track (ARCH-06): `feat/` while the track is unknown. */
export const TRACK_PREFIX: Record<string, string> = { full: 'feat', fix: 'fix', chore: 'chore' };

/** The tracks DEC-48 retired, and what each is now. */
export const RETIRED_TRACKS: Record<string, string> = { story: '--track full', cover: '--track full', hotfix: '--track fix --urgent' };
/** Every prefix a change branch may have. `refactor/` is a `chore` named by hand: the track never gives it (DEC-70). */
export const PREFIXES = [...new Set(Object.values(TRACK_PREFIX)), 'refactor'];

/** What each placeholder may hold. */
const PART: Record<string, string> = {
  prefix: `(?:${PREFIXES.join('|')})`,
  slug: '[a-z0-9]+(?:-[a-z0-9]+)*',
  change: '(?:DEV|CHG)-\\d+',
  n: '\\d+',
};

/** The kinds in the order a name is read: the most specific first. A change has one branch (DEC-48). */
export const KINDS = ['edit', 'change'];

const escapeRegex = (s: string): string => s.replace(/[.*+?^$()|[\]\\]/g, '\\$&');

/** The regular expression of a pattern, with one named group per placeholder. */
export function patternRegex(pattern: string): RegExp {
  const src = pattern
    .split(/(\{\w+\})/)
    .map((part) => {
      const k = part.match(/^\{(\w+)\}$/)?.[1];
      if (!k) return escapeRegex(part);
      if (!PART[k]) throw new Error(`branches: unknown placeholder {${k}} in "${pattern}"`);
      return `(?<${k}>${PART[k]})`;
    })
    .join('');
  return new RegExp(`^${src}$`);
}

/** A name from a pattern. Every placeholder must be given and valid. */
export function formatName(pattern: string, values: Record<string, string | number | null | undefined>): string {
  const name = pattern.replace(/\{(\w+)\}/g, (_, k: string) => {
    if (values[k] == null || values[k] === '') throw new Error(`branches: "${pattern}" needs {${k}}`);
    return String(values[k]);
  });
  if (!patternRegex(pattern).test(name)) throw new Error(`"${name}" is not a valid ${pattern} name: a slug is lowercase words joined by hyphens`);
  return name;
}

/**
 * What a branch name is: { kind, ...placeholders }, or null when it is no work branch. A task's short
 * branch (`feat/{slug}--{task}`, ARCH-06) is no work branch: it never opens a PR.
 */
export function parseName(name: string, branches: Record<string, string>): ({ kind: string } & Record<string, string>) | null {
  for (const kind of KINDS) {
    const m = name.match(patternRegex(branches[kind]));
    if (m) return { kind, ...m.groups };
  }
  return null;
}

/** A slug from free text: `Automations for jobs` → `automations-for-jobs`. */
export const slugify = (s: unknown): string =>
  String(s)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
