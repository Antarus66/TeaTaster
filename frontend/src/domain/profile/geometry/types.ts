import type { Vertex } from '@/domain/profile/geometry/folds';
import type { ProfilePoint } from '@/domain/profile/contracts';

export type Face = Readonly<{
  id: string;
  root: Vertex;
  ridge: Vertex;
  side: readonly Vertex[];
  clockwise: boolean;
}>;

export type Plane = Readonly<{
  number?: number;
  height: number;
  points: readonly ProfilePoint[];
  outline: readonly Vertex[];
  faces: readonly Face[];
}>;
