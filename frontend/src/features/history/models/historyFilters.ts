import type { Kind } from '@/domain/tea';
import type { TimelineData } from '../types/history.types';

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
  const reversedRange=query.start && query.end && query.start > query.end;
  return reversedRange ? null : query;
}
