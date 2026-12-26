import { tastingDate } from '@/shared/i18n/format';
import type { Kind } from '@/shared/types/tea';

import type { TimelineData } from '@/features/history/types/history.types';

export const criteria = {
  name: 'teaName',
  producer: 'producer',
  type: 'type',
  aroma: 'aroma',
  start: 'from',
  end: 'through',
  rating: 'rating',
};

export type Key = keyof typeof criteria;
export type Filters = Partial<Record<Key, string>>;
export const keys = Object.keys(criteria) as Key[];

export function filterOptions(types: Kind[], aromas: TimelineData['aromas'], language: string) {
  const lang = language === 'ua' ? 'ua' : 'en';

  return {
    type: types.map((o) => ({ value: String(o.id), label: o.name })),
    rating: [1, 2, 3, 4, 5].map((n) => ({ value: String(n), label: String(n) })),
    aroma: aromas.map((a) => ({ value: a.id, label: a[lang] })),
  };
}

export const isChoice = (key: Key) => key === 'aroma' || key === 'type' || key === 'rating';
export const isDate = (key: Key) => key === 'start' || key === 'end';

export function filterValue(
  key: Key,
  value: string,
  options: ReturnType<typeof filterOptions>,
  language: string,
) {
  // Date-only criteria describe the viewer's local day.
  if (isDate(key)) return tastingDate(value + 'T12:00', language);

  if (!isChoice(key)) return value;

  return options[key].find((option) => option.value === value)?.label ?? value;
}

export function removeFilter(query: Filters, key: Key) {
  const next = { ...query };
  delete next[key];
  return next;
}

// Date inputs are local YYYY-MM-DD values. The timeline supplies the viewer zone.
export function applyFilters(draft: Filters): Filters | null {
  const query: Filters = {};

  for (const key of keys) {
    const value = draft[key]?.trim();

    if (value) query[key] = value;
  }

  const reversedRange = query.start && query.end && query.start > query.end;
  return reversedRange ? null : query;
}
