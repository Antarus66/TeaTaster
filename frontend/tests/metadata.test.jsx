import '../i18n/i18n';
import React from 'react';
import { test, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { MetadataForm, numbers, submission } from '../components/Metadata';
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
  const { rerender } = render(<MetadataForm value={d} keys={numbers(d)} change={() => {}} />);
  expect(screen.getAllByLabelText('Temperature (°C)')[0].value).toBe('90');
  const flat = { ...d, tracking: false };
  rerender(<MetadataForm value={flat} keys={numbers(flat)} change={() => {}} />);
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
