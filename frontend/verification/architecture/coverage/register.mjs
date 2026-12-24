import { readFileSync } from 'node:fs';
import { existsSync } from 'node:fs';
import { compare } from './identities.mjs';
import { boards } from '../../boards.mjs';
import { createHash } from 'node:crypto';

export function checkRegister() {
  const expected = JSON.parse(readFileSync(new URL('./expected.json', import.meta.url)));
  const moves = JSON.parse(readFileSync(new URL('../migration/moves.json', import.meta.url)));
  for (const group of ['unit', 'browser', 'verification', '.storybook']) {
    for (const id of expected[group]) {
      const [file] = id.split(' | ');
      if (!existsSync(file) && !(moves[file] && existsSync(moves[file])))
        throw Error('COVERAGE restore ' + id);
    }
  }
  compare(
    expected.boards,
    boards.map(({ id, name }) => {
      const file = id + '-' + name + '.png';
      return (
        file +
        ' ' +
        createHash('sha256')
          .update(readFileSync('verification/references/' + file))
          .digest('hex')
      );
    }),
  );
}
