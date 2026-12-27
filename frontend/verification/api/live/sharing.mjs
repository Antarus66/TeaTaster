import { strict as assert } from 'node:assert';

import { reviewRoot } from '@/shared/models/wheel';

export function checkPublic(received, detail, consent) {
  const { tea, wheel, groups, tracking, started_at, rating, notes } = detail;
  reviewRoot(received.wheel);
  assert.deepEqual(received, {
    tea: { name: tea.name, type_name: tea.type_name, producer: tea.producer, year: tea.year },
    wheel: { revision: wheel.revision, root: wheel.root },
    groups,
    tracking,
    started_at,
    rating,
    ...(consent ? { notes } : {}),
  });
}
