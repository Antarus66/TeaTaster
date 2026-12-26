import { resolve } from 'node:path';
import { readFileSync } from 'node:fs';

// Next reads paths directly. Give both Vite runners the same directory aliases.
const { compilerOptions } = JSON.parse(readFileSync('tsconfig.json', 'utf8'));
const directory = (pattern) => pattern.replace(/\/\*$/, '');

export const aliases = Object.fromEntries(
  Object.entries(compilerOptions.paths).map(([pattern, [target]]) => [
    directory(pattern),
    resolve(directory(target)),
  ]),
);
