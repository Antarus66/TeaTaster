import type { Details } from '@/shared/types/tea';

export const empty: Details = { name: '', type: '', producer: '', year: '' };

export function fields({ name, type, producer, year }: Details) {
  return { name: name.trim(), type: Number(type), producer, year: year ? Number(year) : null };
}
