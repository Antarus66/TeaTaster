import { expect, test } from 'vitest';

import {
  dayFilters,
  groupActivity,
  localDate,
  monthBounds,
} from '@/features/history/models/activity';

test('intersects local months with inclusive filters without mutating applied bounds', () => {
  const query = {
    type: '2',
    aroma: 'a',
    name: 'Tea',
    producer: 'Hill',
    rating: '5',
    start: '2023-12-05',
    end: '2024-03-01',
  };
  expect(monthBounds('2023-11', query)).toBeUndefined();
  expect(monthBounds('2023-12', query)).toEqual({ ...query, end: '2023-12-31' });
  expect(monthBounds('2024-02', query)).toEqual({
    ...query,
    start: '2024-02-01',
    end: '2024-02-29',
  });
  expect(monthBounds('2024-03', query)).toEqual(dayFilters(query, '2024-03-01'));
  expect(dayFilters(query)).toBe(query);
  expect(query.start).toBe('2023-12-05');
});

test('maps to the viewer day at local year and daylight saving boundaries', () => {
  const date = localDate('Europe/Prague');
  expect(date(new Date('2025-12-31T23:00Z'))).toBe('2026-01-01');
  expect(date(new Date('2026-03-28T23:00Z'))).toBe('2026-03-29');
  expect(date(new Date('2026-03-29T22:00Z'))).toBe('2026-03-30');
  expect(localDate('America/New_York')(new Date('2026-01-01T04:59Z'))).toBe('2025-12-31');
  const entries = ['2026-10-25T01:30Z', '2026-10-25T00:30Z', '2026-10-24T22:00Z'].map(
    (startedAt, id) => ({ id, name: 'Spring', startedAt }),
  );
  expect(groupActivity(entries, 'Europe/Prague').get('2026-10-25')).toEqual(entries);
});
