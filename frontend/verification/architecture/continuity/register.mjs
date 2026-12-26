import { existsSync } from 'node:fs';

import { compare } from '#verification/architecture/continuity/identities.mjs';
import { boardHashes, read } from '#verification/architecture/continuity/artifacts.mjs';

export function checkRegister() {
  const expected = read(
    new URL(import.meta.resolve('#verification/architecture/continuity/expected.json')),
  );

  for (const group of ['unit', 'browser', 'verification', '.storybook']) {
    for (const id of expected[group]) {
      const [file] = id.split(' | ');

      if (!existsSync(file)) throw Error('COVERAGE restore ' + id);
    }
  }

  compare(expected.boards, boardHashes());
}
