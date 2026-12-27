import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

import { assertPair } from '#verification/openapi/pair.mjs';

function git(...args) {
  return execFileSync('git', args, { cwd: '..', encoding: 'utf8' });
}

export function candidate() {
  const input = assertPair();
  const paths = git('ls-files', '--cached', '--others', '--exclude-standard', '-z')
    .split('\0')
    .filter(Boolean)
    .sort();
  const source = createHash('sha256');

  for (const path of paths) {
    const file = '../' + path;
    const digest = existsSync(file)
      ? createHash('sha256').update(readFileSync(file)).digest('hex')
      : 'deleted';
    source.update(JSON.stringify([path, digest]));
  }

  return { revision: git('rev-parse', 'HEAD').trim(), source: source.digest('hex'), input };
}
