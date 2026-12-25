import type { Vertex } from './folds';
import type { ProfilePoint } from '../contracts';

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
