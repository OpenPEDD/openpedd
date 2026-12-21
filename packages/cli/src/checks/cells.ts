// How a cell of a spec table reads to the checks: its code spans, its plain text, and whether it is empty.

export const codes = (cell: string): string[] => [...cell.matchAll(/`([^`]+)`/g)].map((m) => m[1]);
export const plain = (cell: string): string =>
  cell
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_]/g, '')
    .trim();
export const none = (cell: string): boolean => ['', '—', '-'].includes(plain(cell));
