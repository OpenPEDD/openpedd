// What the caller hands the reader beyond the spec: the workspace, the files it names, the stack, the
// change branches. The reader never reads them from a disk itself.

/** A change branch, as `viewData`'s caller reads it. */
export interface BranchSource {
  name: string;
  files?: Record<string, string> | Map<string, string>;
  changes?: string[];
  [field: string]: unknown;
}

/**
 * What the caller has beyond the spec (`viewData`'s `sources`). Each is parsed from a file the
 * reader does not read itself, so each is typed as loosely as that file is.
 */
export interface ViewSources {
  workspace?: Record<string, any> | null;
  workspaceLines?: Record<string, number>;
  files?: Record<string, string> | Map<string, string>;
  stack?: Record<string, any> | null;
  packages?: Record<string, { name?: string | null; dependencies?: string[]; [field: string]: unknown }>;
  branches?: BranchSource[];
  product?: string | null;
  commit?: string | null;
  [field: string]: unknown;
}
