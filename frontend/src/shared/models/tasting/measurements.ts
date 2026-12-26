import { maxInfusions, units } from '@/shared/constants/tasting';
import type { Metadata, Metrics } from '@/shared/types/tasting';

export function isInfusionNumber(value: number) {
  return Number.isInteger(value) && value >= 1 && value <= maxInfusions;
}

export function parameters(value: Metadata, keys: number[]) {
  return {
    notes: value.notes || '',
    rating: value.rating || null,
    groups: keys.map((key) => ({
      ...(key ? { number: key } : {}),
      ...Object.fromEntries(
        Object.keys(units).map((name) => {
          const v = value.brewing?.[key]?.[name as keyof Metrics];
          return [name, v == null || v === '' ? null : Number(v)];
        }),
      ),
    })),
  };
}
