import { type Projection, matches } from '@/design-system/profile/projection/projection';
import type { Geometry } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';

export type Labels = ReadonlyMap<string, { color: string; name: string }>;
export type Mark = ProfilePoint & Readonly<{ color: string; name: string }>;
export type Layer = Readonly<{ number?: number; height: number; points: readonly Mark[] }>;

export function layers(model: Geometry, labels: Labels, selection: Selection): Layer[] {
  return model.planes.map(({ height, number, points }) => ({
    height,
    number,
    points: points
      .filter((point) => matches(selection, point))
      .map((point) => {
        const label = labels.get(point.id);

        if (!label) throw Error('Missing published cloud pigment');

        return { ...point, color: label.color, name: label.name };
      }),
  }));
}

// Only the farthest observation sets reach. Every reading adds to the curl.
export function crowns(points: readonly Mark[]) {
  const tips = new Map<string, Mark>();
  const totals = new Map<string, number>();

  for (const point of points) {
    if ((tips.get(point.id)?.level ?? 0) < point.level) tips.set(point.id, point);

    totals.set(point.id, (totals.get(point.id) ?? 0) + point.level);
  }

  return [...tips.values()]
    .sort((a, b) => a.angle - b.angle)
    .map((point) => ({ ...point, fullness: totals.get(point.id) ?? 0 }));
}

export type Relief = {
  (ctx: CanvasRenderingContext2D, frame: Projection, selection: Selection): void;
  dispose(): void;
};
export type CreateRelief = (model: Geometry, labels: Labels, failed: () => void) => Relief;
