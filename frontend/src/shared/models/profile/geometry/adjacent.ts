import type { ProfilePoint } from '@/shared/types/profile';

export type AdjacentPair = Readonly<{ from: ProfilePoint; to: ProfilePoint }>;

export function adjacentPairs(points: readonly ProfilePoint[]): readonly AdjacentPair[] {
  // Actual numbers preserve breaks even if a layer was filtered out or arrives out of order.
  const prior = new Map(points.map((point) => [point.number + '/' + point.id, point]));
  const pairs: AdjacentPair[] = [];

  for (const to of points) {
    if (to.number === undefined) continue;

    const from = prior.get(to.number - 1 + '/' + to.id);

    if (from) pairs.push({ from, to });
  }

  return pairs;
}
