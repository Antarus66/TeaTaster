import { adjacentPairs, type AdjacentPair, type Geometry } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { matches, type Projection, type Mark } from '@/design-system/profile/projection/projection';

export const wellRadius = 178;

export type Pair = AdjacentPair & Readonly<{ active: boolean }>;
export type Glaze = Readonly<{
  points: readonly ProfilePoint[];
  visible: readonly ProfilePoint[];
  strongest: readonly ProfilePoint[];
  pairs: readonly Pair[];
  selection: Selection;
  colors: ReadonlyMap<string, string>;
}>;

// The caller retains the texture canvas and can reuse it across camera changes.
export type Well = (glaze: Glaze, resolution: number) => HTMLCanvasElement;
export type PearlPainter = (
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  glaze: Glaze,
  labels: ReadonlyMap<string, { name: string; color: string }>,
) => Mark[];
export type Tower = {
  draw: (frame: Projection, glaze: Glaze, well: HTMLCanvasElement) => void;
  dispose: () => void;
};
export type CreateTower = (canvas: HTMLCanvasElement, failed: () => void) => Tower;

export function glazeData(model: Geometry, selection: Selection): Glaze {
  const points = model.planes.flatMap((plane) => plane.points);
  const visible = points.filter((p) => matches(selection, p));
  const sources = new Map<string, ProfilePoint>();

  for (const p of visible) {
    if ((sources.get(p.id)?.level ?? 0) < p.level) sources.set(p.id, p);
  }

  return {
    selection,
    points,
    visible,
    strongest: [...sources.values()],
    pairs: adjacentPairs(points).map(({ from, to }) => ({
      from,
      to,
      active: matches(selection, from) || matches(selection, to),
    })),
    colors: new Map(model.outer.map((leaf) => [leaf.id, leaf.getColor()])),
  };
}
