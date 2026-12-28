import type { Plane } from '@/shared/models/profile/geometry/types';
import { mix, polar, smooth, turn, type Vertex } from '@/shared/models/profile/geometry/folds';

type Tint = Readonly<{ id: string; opacity: number; path: readonly Vertex[] }>;

export type Wash = Readonly<{
  lower: number;
  upper: number;
  lines: readonly (readonly Vertex[])[];
  tints: readonly Tint[];
  threads?: readonly (readonly [Vertex, Vertex])[];
}>;

// Intersect a ray with a sampled outline. Cubic parameters aren't angles,
// and adaptive sampling gives each outline a different number of vertices.
function section({ outline }: Plane) {
  const edges = outline
    .map((v) => ({
      ...v,
      angle: (Math.atan2(v.x, -v.z) + turn) % turn,
    }))
    .sort((a, b) => a.angle - b.angle);

  function radius(angle: number) {
    const theta = (angle + turn) % turn;
    let low = 0;
    let high = edges.length;

    while (low < high) {
      const i = (low + high) >>> 1;

      if (edges[i].angle < theta) {
        low = i + 1;
      } else {
        high = i;
      }
    }

    const a = edges[low ? low - 1 : edges.length - 1];
    const b = edges[low % edges.length];
    const cross = (b.z - a.z) * Math.sin(theta) + (b.x - a.x) * Math.cos(theta);

    return (a.x * b.z - a.z * b.x) / cross;
  }

  return { edges, radius };
}

// Adjacent aromas each get at most half the gap on their side.
function tintWidth(angle: number, direction: number, angles: Iterable<number>) {
  let width = (turn * 12.5) / 360;

  for (const other of angles) {
    if (other === angle) continue;

    const gap = (direction * (other - angle) + turn) % turn;
    width = Math.min(width, gap / 2);
  }

  return width;
}

type Lane = (angle: number) => (progress: number) => Vertex;

function aromaTints(lower: Plane, upper: Plane, lane: Lane) {
  const tints: Tint[] = [];
  const notes = new Map([...lower.points, ...upper.points].map((p) => [p.id, p.angle]));

  for (const [id, angle] of notes) {
    const from = lower.points.some((p) => p.id === id);
    const to = upper.points.some((p) => p.id === id);

    const spansBothPlanes = from && to;

    for (const sign of [-1, 1]) {
      const width = tintWidth(angle, sign, notes.values());

      // A one-sided appearance tapers to zero before halfway.
      function strip(t: number) {
        const extent = spansBothPlanes ? 1 - 0.22 * Math.sin(Math.PI * t) : (1 - t) ** 0.65;
        const height = spansBothPlanes ? t : from ? 0.44 * t : 1 - 0.44 * t;
        const steps = Math.max(1, Math.ceil((width * extent * 360) / turn));

        return Array.from({ length: steps + 1 }, (_, j) =>
          lane(angle + (sign * width * extent * j) / steps)(height),
        );
      }

      let previous = strip(0);

      for (let k = 1; k <= 10; k++) {
        const next = strip(k / 10);
        tints.push({
          id,
          opacity: (sign > 0 ? 0.36 : 0.55) * (spansBothPlanes ? 1 : 1 - (k - 1) / 10),
          path: [...previous, ...next.slice().reverse()],
        });
        previous = next;
      }
    }
  }

  return tints;
}

// Pair both boundaries at identical angles. Height advances uniformly while
// radius eases in/out, including where a repeated aroma changes strength.
export function betweenPlanes(lower: Plane, upper: Plane, mesh = false): Wash {
  const a = section(lower);
  const b = section(upper);
  const angles = [...new Set([...a.edges, ...b.edges].map((e) => e.angle))].sort((x, y) => x - y);

  function lane(angle: number) {
    const start = a.radius(angle);
    const end = b.radius(angle);

    return (t: number) =>
      polar(angle, mix(start, end, smooth(t)), mix(lower.height, upper.height, t));
  }

  const lanes = angles.map(lane);
  const steps = mesh ? Math.max(4, Math.round((upper.height - lower.height) / 7)) : 18;
  const lines = Array.from({ length: steps - 1 }, (_, i) => lanes.map((at) => at((i + 1) / steps)));
  const tints = aromaTints(lower, upper, lane);
  const wash = { lower: lower.number!, upper: upper.number!, lines, tints };

  if (!mesh) return wash;

  // Keep the grid aligned across every layer. Extra threads land exactly on
  // the measured tips even when the neighboring infusion has different aromas.
  const bearings = new Set(Array.from({ length: 48 }, (_, i) => (turn * i) / 48));

  for (const point of [...lower.points, ...upper.points]) bearings.add(point.angle);

  const threads = Array.from(bearings, (angle) => {
    const at = lane(angle);
    return [at(0), at(1)] as const;
  });
  return { ...wash, threads };
}
