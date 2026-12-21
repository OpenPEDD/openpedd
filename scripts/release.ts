// The releases a push to main is missing (ARCH-08, a package; DEC-63): each package under packages/ whose
// <name>@<version> has no tag yet, with the lines of CHANGELOG.md that name that version as its notes.
//
//   node scripts/release.ts          prints them
//   node scripts/release.ts --run    creates each tag and GitHub release, with gh
import { execFileSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';

/** What is read of a package's package.json. */
export interface Package {
  name: string;
  version: string;
  private?: boolean;
}

/** A release to make: its tag and its notes. */
export interface Release {
  tag: string;
  notes: string;
}

/** The changelog's bullets that name `<name>` <version>, or a line saying there is none. */
export function notesOf(changelog: string, name: string, version: string): string {
  const bullets = changelog
    .replaceAll('\r\n', '\n')
    .split(/\n(?=- |#|\n)/)
    .filter((b) => b.startsWith('- '));
  const named = bullets.filter((b) => new RegExp(`\`${name}\` ${version.replaceAll('.', '\\.')}(?![.\\d])`).test(b));
  return named.join('\n').trim() || `${name} ${version}.`;
}

/** Each package with no tag: { tag, notes }. A private package is not released. */
export function missing(packages: Package[], tags: string[], changelog: string): Release[] {
  return packages
    .filter((p) => !p.private)
    .map((p) => ({ tag: `${p.name}@${p.version}`, notes: notesOf(changelog, p.name, p.version) }))
    .filter((r) => !tags.includes(r.tag));
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const git = (...args: string[]): string => execFileSync('git', args, { encoding: 'utf8' }).trim();
  const root = git('rev-parse', '--show-toplevel');
  const packages = readdirSync(join(root, 'packages')).map(
    (d): Package => JSON.parse(readFileSync(join(root, 'packages', d, 'package.json'), 'utf8')),
  );
  const todo = missing(packages, git('tag', '--list').split('\n'), readFileSync(join(root, 'CHANGELOG.md'), 'utf8'));
  if (!todo.length) console.log('Every version is released.');
  for (const { tag, notes } of todo) {
    console.log(`${tag}\n${notes}\n`);
    if (process.argv.includes('--run'))
      execFileSync('gh', ['release', 'create', tag, '--target', git('rev-parse', 'HEAD'), '--title', tag, '--notes', notes, '--prerelease'], {
        stdio: 'inherit',
      });
  }
}
