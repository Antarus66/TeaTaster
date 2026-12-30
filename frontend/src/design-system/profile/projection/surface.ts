import type { Geometry } from '@/shared/models/profile';
import type { Mark, Projection } from '@/design-system/profile/projection/projection';

export type Labels = Map<string, { name: string; color: string }>;
export type Plane = Geometry['planes'][number];

export type PaintPoint = (mark: Mark, radius: number, opacity: number) => void;

export type ProfileSurface = {
  ground?: (ctx: CanvasRenderingContext2D, frame: Projection) => void;
  (
    context: CanvasRenderingContext2D,
    projection: Projection,
    plane: Plane,
    labels: Labels,
    opacity: number,
    trace?: string,
  ): void | PaintPoint;
};
