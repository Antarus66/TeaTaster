import { numbers, type Draft } from '@/features/tasting/models/draft';

export function invalidMeasurement(draft: Draft) {
  for (const k of numbers(draft)) {
    if (
      Object.values(draft.brewing?.[k] || {}).some(
        (v) => v != null && v !== '' && (!Number.isFinite(Number(v)) || Number(v) <= 0),
      )
    ) {
      return k;
    }
  }
}
