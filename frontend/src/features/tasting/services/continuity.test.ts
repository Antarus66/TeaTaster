import { afterEach, expect, test } from 'vitest';

import { submission } from '@/features/tasting/models/draft';

import { key, load } from '@/features/tasting/services/drafts';

afterEach(() => localStorage.removeItem(key));

test('schema 4 replay preserves a locked request across expiry and drops hidden input', () => {
  const started = '2026-02-01T10:00:00Z';
  const pending = {
    notes: '',
    rating: null,
    draft_id: 'stored-id',
    started_at: started,
    wheel: 7,
    tracking: false,
    tea: 3,
    groups: [{ temperature: null, volume: null, weight: null, seconds: 12, picks: ['fruit'] }],
  };

  const draft = {
    owner: 'member',
    id: pending.draft_id,
    editedAt: 1,
    revision: 6,
    started,
    tea: 3,
    tracking: false,
    current: 2,
    picks: { fruit: [2] },
    intensities: { 2: { fruit: 5 } },
    brewing: { 0: { seconds: '12' }, 2: { weight: 8 } },
    wheel: {
      id: 7,
      revision: 2,
      root: { children: [{ id: 'fruit', en: 'Fruit', ua: 'Фрукт', kind: 'leaf' }] },
    },
    pending,
  };
  const original = JSON.stringify({ schema: 4, slots: { member: [draft] } });
  localStorage.setItem('tea.drafts', original);
  const restored = load(true).slots.member[0];
  expect(submission(restored)).toStrictEqual(pending);
  expect(restored.pending).toStrictEqual(pending);
  expect(localStorage.getItem(key)).toBe(original);
});
