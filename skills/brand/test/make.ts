// Builds the files the brand tests read, in a temporary folder: PNGs, an ICO and a font with its
// license in the name table, so no binary lives in the repository.

import { mkdirSync, mkdtempSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { deflateSync } from 'node:zlib';

const crcTable = Array.from({ length: 256 }, (_, n) => {
  let c = n;
  for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
  return c >>> 0;
});
const crc = (b: Buffer): number => {
  let c = 0xffffffff;
  for (const x of b) c = crcTable[(c ^ x) & 255] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};
const chunk = (type: string, data: Buffer): Buffer => {
  const len = Buffer.alloc(4);
  len.writeUInt32BE(data.length);
  const td = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const c = Buffer.alloc(4);
  c.writeUInt32BE(crc(td));
  return Buffer.concat([len, td, c]);
};

/** An RGBA PNG of one color; `hole` makes its first pixel transparent. */
export function png(width: number, height: number, { hole = false }: { hole?: boolean } = {}): Buffer {
  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(width, 0);
  ihdr.writeUInt32BE(height, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  const rows: Buffer[] = [];
  for (let y = 0; y < height; y++) {
    const row = Buffer.alloc(1 + width * 4);
    for (let x = 0; x < width; x++) row.set([20, 40, 60, hole && x === 0 && y === 0 ? 0 : 255], 1 + x * 4);
    rows.push(row);
  }
  return Buffer.concat([
    Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]),
    chunk('IHDR', ihdr),
    chunk('IDAT', deflateSync(Buffer.concat(rows))),
    chunk('IEND', Buffer.alloc(0)),
  ]);
}
/** An ICO holding one PNG of `size`. */
export function ico(size: number): Buffer {
  const img = png(size, size),
    head = Buffer.alloc(22);
  head.writeUInt16LE(0, 0);
  head.writeUInt16LE(1, 2);
  head.writeUInt16LE(1, 4);
  head[6] = size >= 256 ? 0 : size;
  head[7] = size >= 256 ? 0 : size;
  head.writeUInt16LE(1, 10);
  head.writeUInt16LE(32, 12);
  head.writeUInt32LE(img.length, 14);
  head.writeUInt32LE(22, 18);
  return Buffer.concat([head, img]);
}
/** A TrueType file holding only a name table, its license description (13) and URL (14). */
export function font(license: string, url: string): Buffer {
  const strs = [license, url].map((s) => Buffer.from(s, 'utf16le').swap16());
  const name = Buffer.alloc(6 + 12 * 2);
  name.writeUInt16BE(0, 0);
  name.writeUInt16BE(2, 2);
  name.writeUInt16BE(6 + 24, 4);
  let off = 0;
  strs.forEach((s, i) => {
    const o = 6 + i * 12;
    name.writeUInt16BE(3, o);
    name.writeUInt16BE(1, o + 2);
    name.writeUInt16BE(0x409, o + 4);
    name.writeUInt16BE(13 + i, o + 6);
    name.writeUInt16BE(s.length, o + 8);
    name.writeUInt16BE(off, o + 10);
    off += s.length;
  });
  const table = Buffer.concat([name, ...strs]),
    head = Buffer.alloc(12 + 16);
  head.writeUInt32BE(0x00010000, 0);
  head.writeUInt16BE(1, 4);
  head.write('name', 12, 'ascii');
  head.writeUInt32BE(28, 20);
  head.writeUInt32BE(table.length, 24);
  return Buffer.concat([head, table]);
}
/** Writes { "path": content } under a new temporary folder; returns the folder. */
export function tree(files: Record<string, unknown>): string {
  const root = mkdtempSync(join(tmpdir(), 'pedd-brand-test-'));
  for (const [p, content] of Object.entries(files)) {
    mkdirSync(dirname(join(root, p)), { recursive: true });
    writeFileSync(join(root, p), typeof content === 'string' || Buffer.isBuffer(content) ? content : JSON.stringify(content, null, 2));
  }
  return root;
}
