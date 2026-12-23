import { layout } from '../../aroma/layout';
import type { ProfileData, ProfilePoint } from '../contracts';
import { polar, sampleGap, turn, type Vertex } from './folds';
import { betweenPlanes, type Wash } from './wash';

// 586 / 2120 of the disk is open. Leave 15 model units for the focused marker.
export const wheelSize = 674;
export const maxRadius = 171;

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

function contour(points: ProfilePoint[]) {
  const outline: Vertex[] = [];
  const faces: Face[] = [];
  // Each half-face follows the actual outline up to the valley or 22.5°.
  // The renderer clips the straight folds against this same closed path.
  function face(p: ProfilePoint, side: Vertex[], clockwise: boolean) {
    faces.push({
      id: p.id,
      root: polar(p.angle, p.radius * 0.16, p.y),
      ridge: polar(p.angle, p.radius * 0.412, p.y),
      side,
      clockwise,
    });
  }
  points.forEach((p, index) => {
    const q = points[(index + 1) % points.length];
    const gap = sampleGap(p, q);
    const span = q.angle - p.angle + (q.angle > p.angle ? 0 : turn);
    const limit = Math.min(turn / 16, span / 2);
    function edge(peak: ProfilePoint) {
      const until = gap.findIndex(
        (v) =>
          Math.atan2(Math.abs(peak.x * v.z - peak.z * v.x), peak.x * v.x + peak.z * v.z) >
          limit + 1e-10,
      );
      return gap.slice(0, until);
    }
    outline.push(...gap.slice(0, -1));
    face(p, edge(p), true);
    gap.reverse();
    face(q, edge(q), false);
  });
  return { outline, faces };
}

// The complete pinned ordering and last recorded number set the scales.
// No selection, locale, measurements or viewport participate in this model.
export function profileGeometry({ tree, groups }: ProfileData) {
  const outer = tree ? layout(tree).outer : [];
  const last = Math.max(1, ...groups.map((g) => g.number ?? 1));
  const step = Math.min(85, 425 / Math.max(1, last - 1));
  const planes: Plane[] = groups.map(({ number, picks, intensities }) => {
    const height = number === undefined ? 55 : (number - 1) * step;
    const picked = new Set(picks);
    const points: ProfilePoint[] = [];
    outer.forEach(({ id }, index) => {
      if (!picked.has(id)) return;
      const recorded = intensities?.[id];
      const level = recorded ?? 4;
      const radius = (maxRadius * level) / 5;
      const angle = (turn * (index + 0.5)) / outer.length;
      points.push({ id, number, recorded, level, angle, radius, ...polar(angle, radius, height) });
    });
    return { number, height, points, ...contour(points) };
  });
  const washes: Wash[] = [];
  for (let i = 1; i < planes.length; i++) {
    const lower = planes[i - 1],
      upper = planes[i];
    if (
      lower.number &&
      upper.number === lower.number + 1 &&
      lower.points.length &&
      upper.points.length
    ) {
      washes.push(betweenPlanes(lower, upper));
    }
  }
  return { outer, planes, washes };
}

export type Geometry = ReturnType<typeof profileGeometry>;
