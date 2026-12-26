import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync } from 'node:fs';

function git(...args) {
  return execFileSync('git', args, { cwd: '..', encoding: 'utf8' });
}

function generatedInput(file) {
  const match = readFileSync(file, 'utf8')
    .split('\n', 1)[0]
    .match(/Input SHA-256: ([a-f0-9]{64})$/);

  if (!match) throw Error('Missing input fingerprint. Run npm run api:generate.');

  return match[1];
}

export function candidate() {
  const input = generatedInput('src/shared/types/schema.ts');

  if (generatedInput('src/shared/http/validation/validators.mjs') !== input) {
    throw Error('Mixed generated pair. Run npm run api:generate.');
  }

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
