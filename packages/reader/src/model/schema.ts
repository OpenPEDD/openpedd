// The tables of a product, read from what its ORM keeps in the repository (DEC-39, DEC-71, DEC-72): never the
// product's code run, never a database. One file per ORM reads it: `drizzle.ts` and `prisma.ts`.
import { drizzleFiles, readDrizzle } from './drizzle.js';
import { prismaFiles, prismaFolders, readPrisma } from './prisma.js';
import { cmp, trimmed } from './schema-files.js';

/** `views.data-model` of workspace.yaml (ENT-16). */
export interface SchemaSource {
  path: string;
  format?: string;
  /** The Postgres schemas whose tables are read; `[public]` by default. */
  schemas?: string[];
  /** Where what each table is, is said, when it is not beside `path`: the folder of SQL migrations. */
  comments?: string;
}
export interface Column {
  name: string;
  type: string;
  nullable: boolean;
  key: boolean;
  unique: boolean;
}
export interface ForeignKey {
  columns: string[];
  /** The table it points to, as `Table.id`. */
  to: string;
}
export interface TablePolicy {
  name: string;
  for: string;
  roles: string[];
  rule: string;
}
export interface Table {
  /** Its name, with its schema before it when it is not `public`. */
  id: string;
  name: string;
  schema: string;
  columns: Column[];
  foreignKeys: ForeignKey[];
  policies: TablePolicy[];
  /** Whether the database filters its rows; null when what the ORM keeps does not say. */
  guarded: boolean | null;
  /** What its comment says it is: `ENT-nn`, or `ENT-nn, ENT-nn` when it keeps several, or `system`. */
  comment: string | null;
}
export interface Schema {
  path: string;
  format: string;
  /** Whether a file of it was found. */
  found: boolean;
  tables: Table[];
  /** What cannot be read, as a sentence. */
  problem: string | null;
}

/** The formats read, one per ORM. */
export const SCHEMA_FORMATS = ['drizzle', 'prisma'];

/** The files and folders a schema is looked for in: what a caller lists before `schemaFiles` chooses. */
export function schemaFolders(source: SchemaSource | null | undefined): string[] {
  if (!source?.path) return [];
  if (source.format === 'prisma') return prismaFolders(source);
  return [source.path, source.comments].filter((p): p is string => !!p).map(trimmed);
}

/** Which of the repository's `paths` a schema is read from: what the ORM keeps, and what says what each table is. */
export function schemaFiles(source: SchemaSource | null | undefined, paths: Iterable<string>): string[] {
  if (!source?.path) return [];
  const found = source.format === 'drizzle' ? drizzleFiles(source, [...paths]) : source.format === 'prisma' ? prismaFiles(source, [...paths]) : [];
  return [...new Set(found)];
}

/** The schema `views.data-model` names, from the files the caller read; null when it names none. */
export function readSchema(source: SchemaSource | null | undefined, files: Map<string, string>): Schema | null {
  if (!source?.path) return null;
  const path = trimmed(source.path),
    format = String(source.format ?? '');
  const nothing = { path, format, found: false, tables: [] };
  if (!SCHEMA_FORMATS.includes(format)) return { ...nothing, problem: `the format \`${format}\` is not read: ${SCHEMA_FORMATS.join(', ')}` };
  const used = schemaFiles(source, files.keys());
  try {
    const all = format === 'prisma' ? readPrisma(used, files) : readDrizzle(used, files);
    if (!all) return { ...nothing, problem: null };
    const wanted = source.schemas?.length ? source.schemas : ['public'];
    const tables = all.filter((t) => wanted.includes(t.schema)).sort((a, b) => cmp(a.id, b.id));
    return { path, format, found: true, tables, problem: null };
  } catch (e) {
    return { ...nothing, found: true, problem: (e as Error).message };
  }
}
