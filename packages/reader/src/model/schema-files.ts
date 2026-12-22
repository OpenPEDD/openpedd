// What the reader of each ORM shares: the paths it is handed, and a table's name with its schema.
export type Json = Record<string, any>;

/** A path of `workspace.yaml` as the repository's files are named: no `./`, no `/` at the end. */
export const trimmed = (p: string): string =>
  p
    .split('/')
    .filter((x) => x && x !== '.')
    .join('/');
export const under = (dir: string, p: string): boolean => dir === '' || p.startsWith(`${dir}/`);
export const cmp = (a: string, b: string): number => (a < b ? -1 : a > b ? 1 : 0);

/** The SQL of a file or a folder, in the order its migrations run. */
export const sqlUnder = (path: string, all: string[]): string[] => all.filter((p) => /\.sql$/i.test(p) && (p === path || under(path, p))).sort(cmp);

/** A table's name, with its schema before it when it is not `public`. */
export const idOf = (schema: string, name: string): string => (schema === 'public' ? name : `${schema}.${name}`);

export function jsonOf(path: string, files: Map<string, string>): Json {
  try {
    return JSON.parse(files.get(path)!) as Json;
  } catch {
    throw new Error(`${path} is not JSON`);
  }
}
