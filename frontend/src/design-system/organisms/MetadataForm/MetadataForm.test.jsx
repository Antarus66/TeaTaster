import '@/shared/i18n';
import React from 'react';
import { expect, test } from 'vitest';
import { render, screen } from '@testing-library/react';

import { MetadataForm } from '@/design-system/organisms/MetadataForm/MetadataForm';
import { numbers, submission } from '@/features/tasting/models/draft';
import { parameters } from '@/shared/models/tasting';

test('submission projects only active strengths, while corrections omit observations', () => {
  const draft = {
    tea: 1,
    wheel: { id: 2 },
    tracking: true,
    picks: { a: [1, 2], b: [2] },
    intensities: { 0: { a: 3 }, 1: { a: 4 }, 2: { a: 2 } },
  };
  const tracked = submission(draft);
  expect(tracked.groups).toMatchObject([
    { number: 1, picks: ['a'], intensities: { a: 4 } },
    { number: 2, picks: ['a', 'b'], intensities: { a: 2 } },
  ]);
  const untracked = submission({ ...draft, tracking: false });
  expect(untracked.groups).toHaveLength(1);
  expect(untracked.groups[0]).toMatchObject({ picks: ['a', 'b'], intensities: { a: 3 } });
  expect(untracked.groups[0]).not.toHaveProperty('number');
  expect(submission({ ...draft, intensities: { 2: {} } }).groups[1]).not.toHaveProperty(
    'intensities',
  );
  expect(parameters(draft, [1, 2]).groups[0]).not.toHaveProperty('intensities');
});

test('restore only active measurements and build mode-specific payloads', () => {
  const d = {
    tea: 2,
    wheel: { id: 1 },
    tracking: true,
    picks: { a: [1, 5] },
    brewing: { 0: { volume: 110 }, 1: { temperature: 90 }, 5: { weight: 2 } },
    rating: 4,
    notes: 'Fresh',
  };

  const ignoreChange = () => {};

  const { rerender } = render(<MetadataForm value={d} keys={numbers(d)} change={ignoreChange} />);
  expect(screen.getAllByLabelText('Temperature (°C)')[0].value).toBe('90');
  const flat = { ...d, tracking: false };

  rerender(<MetadataForm value={flat} keys={numbers(flat)} change={ignoreChange} />);
  expect(screen.getByLabelText('Temperature (°C)').value).toBe('');
  expect(screen.getByLabelText('Water (ml)').value).toBe('110');
  const groups = submission(flat).groups;
  expect(groups).toEqual([
    { picks: ['a'], volume: 110, temperature: null, weight: null, seconds: null },
  ]);
  expect(submission(d).groups.map((g) => [g.number, g.weight, g.volume])).toEqual([
    [1, null, null],
    [5, 2, null],
  ]);
});
