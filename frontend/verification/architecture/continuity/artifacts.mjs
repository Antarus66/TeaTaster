import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { resolve } from 'node:path';

import { missingStories } from '#storybook/coverage.mjs';
import { boards } from '#verification/boards.mjs';

export const read = (file) => JSON.parse(readFileSync(file, 'utf8'));

export function artifacts() {
  const entries = Object.values(read('storybook-static/index.json').entries);

  return {
    routes: Object.keys(read('.next/server/pages-manifest.json')),
    routeStyles: Object.entries(read('.next/build-manifest.json').pages)
      .filter(([, assets]) => assets.some((file) => file.endsWith('.css')))
      .map(([route]) => route),
    stories: entries.filter((e) => e.type === 'story').map((e) => e.id),
    components: missingStories([]),
    overlays: missingStories([], resolve('src/design-system/overlays.tsx')),
    boards: boardHashes(),
  };
}

export function boardHashes() {
  // Retain every previously reviewed drawer and profile digest.
  const references = [
    ...boards,
    { id: 3, name: 'member-drawer' },
    { id: 3, name: 'library-drawer' },
    { id: 7, name: 'account-menu' },
  ];
  return references.map(({ id, name }) => {
    const file = id + '-' + name + '.png';

    return (
      file +
      ' ' +
      createHash('sha256')
        .update(readFileSync('verification/references/' + file))
        .digest('hex')
    );
  });
}
