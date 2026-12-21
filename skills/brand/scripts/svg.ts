// The audit of a logo's SVG, shared by brand-check and logo-sheet: what a vector master may not hold
// (live text, an image, HTML, a script), and what weakens a mark (filters, more than three colors,
// gradients, strokes not expanded). Adapted from logo-design's svg_audit (MKT-34). Zero dependencies.
// Source: OpenPEDD spec Brand Guidelines v1.1 (Logo), MKT-34 v1.1.

/** One finding of the audit. */
export interface Finding {
  level: 'fail' | 'warn';
  code: string;
  msg: string;
}

/** Every color painted in the SVG, lowercased, without none, transparent or currentColor. */
export function paints(svg: string): string[] {
  const found = [...svg.matchAll(/(?:fill|stroke|stop-color)\s*[:=]\s*["']?(#[0-9a-fA-F]{3,8}\b|rgba?\([^)]*\)|oklch\([^)]*\))/g)].map((m) =>
    m[1].toLowerCase(),
  );
  return [...new Set(found)];
}

/** Findings for one SVG: level `fail` (not a master) or `warn` (weakens the mark), with a code. */
export function auditSvg(svg: string): Finding[] {
  const out: Finding[] = [];
  const add = (level: Finding['level'], code: string, msg: string) => out.push({ level, code, msg });
  if (!/<svg[\s>]/.test(svg)) {
    add('fail', 'not-svg', 'not an SVG');
    return out;
  }
  if (!/viewBox=/.test(svg)) add('fail', 'no-viewbox', 'no viewBox, so it cannot scale');
  if (!/<title[\s>]/.test(svg)) add('fail', 'no-title', 'no <title>, so a screen reader gets nothing');
  if (/<text[\s>]/.test(svg)) add('fail', 'live-text', 'live <text>: letters change with the fonts installed; outline them as paths');
  if (/<image[\s>]/.test(svg)) add('fail', 'raster', 'an embedded <image>: a master is vectors only');
  if (/<foreignObject/i.test(svg)) add('fail', 'foreign-object', '<foreignObject>: HTML inside the SVG');
  if (/<script|(?:xlink:)?href=["']https?:/.test(svg)) add('fail', 'outside', 'a script or an outside reference');
  if (/<filter[\s>]|filter\s*[:=]\s*["']?url/.test(svg)) add('warn', 'filter', 'a filter (blur, shadow, glow): it does not print, nor survive 16 px');
  if (/<mask[\s>]/.test(svg)) add('warn', 'mask', 'a <mask>: bake it into paths for print, embroidery and cutting');
  const n = paints(svg).length;
  if (n > 3) add('warn', 'many-colors', `${n} colors: about three in four marks use three or fewer, and each one more costs recall and print`);
  if (/<(linear|radial)Gradient/.test(svg)) add('warn', 'gradient', 'a gradient: keep a flat master; gradients weaken small and in print');
  if (/stroke-width|stroke\s*[:=]\s*["']?#/.test(svg))
    add('warn', 'strokes', 'strokes: expand them to outlines in the master, so the weight holds at every size');
  if (/opacity\s*[:=]\s*["']?0?\.\d/.test(svg)) add('warn', 'opacity', 'transparency: overlaps need a solid fallback for print');
  const vb = svg.match(/viewBox=["']\s*[-\d.]+[\s,]+[-\d.]+[\s,]+([\d.]+)[\s,]+([\d.]+)/);
  if (vb) {
    const ratio = +vb[1] / +vb[2];
    if (ratio < 0.8) add('warn', 'tall', `${ratio.toFixed(2)}:1, taller than wide: awkward in a header and an app icon`);
    if (ratio > 4.5) add('warn', 'extra-wide', `${ratio.toFixed(1)}:1: shrinks badly; give it a stacked lockup and a symbol`);
  }
  return out;
}
