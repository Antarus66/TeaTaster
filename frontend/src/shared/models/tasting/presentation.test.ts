import { expect, test } from 'vitest';

import { reviewGroup, reviewMetadata, teaDetails } from '@/shared/models/tasting/presentation';
import { adapt, parameters } from '@/shared/models/tasting';

test('presentation preserves null, absence and explicit empty notes and producer', () => {
  const tea = { id: 1, type: 1, name: 'Tea', type_name: 'Green', archived_at: null };
  expect(teaDetails(tea)).toEqual({ ...tea, producer: '', year: null });
  expect(teaDetails({ ...tea, year: 2026, producer: 'A' })).toMatchObject({
    year: 2026,
    producer: 'A',
  });
  expect(reviewMetadata({})).toEqual({ rating: null });
  expect(reviewMetadata({ notes: null, rating: null })).toEqual({ rating: null });
  expect(reviewMetadata({ notes: '', rating: 0 })).toEqual({ notes: '', rating: 0 });
  expect(adapt({ root: 42, revision: 1 })).toBeNull();
  expect(adapt({ root: {} })).toBeNull();
});

test('editing converts measurement strings only for the request, strengths stay on picks', () => {
  const value = { brewing: { 1: { seconds: '', volume: '52.5' } } };
  expect(parameters(value, [1]).groups[0]).toMatchObject({
    number: 1,
    seconds: null,
    volume: 52.5,
  });
  expect(value.brewing[1].volume).toBe('52.5');

  for (const strength of [1, 2, 3, 4, 5]) {
    const group = { picks: ['tea'], intensities: { tea: strength } };
    expect(reviewGroup(group).intensities).toEqual(group.intensities);
  }

  for (const strength of [0, 1.5, 6]) {
    expect(() => reviewGroup({ picks: ['tea'], intensities: { tea: strength } })).toThrow();
  }

  expect(() => reviewGroup({ picks: [], intensities: { tea: 1 } })).toThrow();
});
