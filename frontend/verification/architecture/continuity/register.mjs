import { existsSync } from 'node:fs';

import { compare } from './identities.mjs';
import { boardHashes, read } from './artifacts.mjs';

export function checkRegister() {
  const expected = read(new URL('./expected.json', import.meta.url));
  for (const group of ['unit', 'browser', 'verification', '.storybook']) {
    for (const id of expected[group]) {
      const [file] = id.split(' | ');
      if (!existsSync(file)) throw Error('COVERAGE restore ' + id);
    }
  }
  compare(expected.boards, boardHashes());
}
