import { expect, test } from 'vitest';

import {
  applyFilters,
  filterOptions,
  filterValue,
  keys,
  removeFilter,
} from '@/features/history/models/historyFilters';

test('all criteria, including stable retired aroma IDs with localized labels', () => {
  expect(keys).toEqual(['name', 'producer', 'type', 'aroma', 'start', 'end', 'rating']);
  const aromas = [{ id: 'old', en: 'Retired', ua: 'Знятий' }];
  expect(filterOptions([{ id: 4, name: 'Green' }], aromas, 'ua')).toEqual({
    type: [{ value: '4', label: 'Green' }],
    aroma: [{ value: 'old', label: 'Знятий' }],
    rating: ['1', '2', '3', '4', '5'].map((value) => ({ value, label: value })),
  });
  expect(filterOptions([], aromas, 'en').aroma[0].value).toBe('old');
});

test('editing and discarding a draft cannot change applied filters or paging', () => {
  const applied = Object.freeze({ name: 'Tea', type: '3', producer: 'Producer' });
  const draft = { ...applied, name: '  Jade ', producer: '  ', page: '5' };
  expect(applyFilters(draft)).toEqual({ name: 'Jade', type: '3' });
  expect(removeFilter(applied, 'name')).toEqual({ type: '3', producer: 'Producer' });
  expect(applyFilters({})).toEqual({});
  expect(applied).toEqual({ name: 'Tea', type: '3', producer: 'Producer' });
});

test('local inclusive days survive DST boundaries with the viewer zone', () => {
  const day = '2026-03-29';
  const filters = applyFilters({ start: day, end: day });
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
  const params = new URLSearchParams({ ...filters, zone });
  expect(params.get('start')).toBe(day);
  expect(params.get('end')).toBe(day);
  expect(params.get('zone')).toBe(zone);
  expect(applyFilters({ start: day, end: '2026-03-28' })).toBeNull();
});

test('filter chips localize known choices and preserve missing IDs and calendar dates', () => {
  const options = filterOptions([], [{ id: 'fruit', en: 'Fruit', ua: 'Фрукт' }], 'ua');
  expect(filterValue('aroma', 'fruit', options, 'ua')).toBe('Фрукт');
  expect(filterValue('type', '42', options, 'en')).toBe('42');
  expect(filterValue('start', '2026-03-29', options, 'en')).toBe('29 Mar 2026');
  expect(filterValue('producer', 'Tea house', options, 'en')).toBe('Tea house');
});
