import { BufferGeometry, Float32BufferAttribute } from 'three';
import { mix, polar, smooth, turn, type Geometry } from '@/shared/models/profile';
import type { ProfilePoint } from '@/shared/types/profile';

function sampling(planes: Geometry['planes']) {
  const bearings = [...new Set(planes.flatMap((p) => p.points.map((point) => point.angle)))].sort(
    (a, b) => a - b,
  );
  const next = (angles: number[], i: number) => angles[i + 1] ?? angles[0] + turn;
  return bearings.flatMap((angle, i) => {
    const span = next(bearings, i) - angle;
    const count = Math.ceil((320 * span) / turn);
    return Array.from({ length: count }, (_, j) => angle + (span * j) / count);
  });
}

// Resample the same folded outline used by the shared profile at the mesh bearings.
function contour(angles: number[], plane: Geometry['planes'][number]) {
  const edges = plane.outline
    .map((v) => ({ angle: (Math.atan2(v.x, -v.z) + turn) % turn, r: Math.hypot(v.x, v.z) }))
    .sort((a, b) => a.angle - b.angle);
  const { points } = plane;
  return angles.map((angle) => {
    const theta = (angle + turn) % turn;
    const right = edges.findIndex((v) => v.angle > theta);
    const a = edges[(right <= 0 ? edges.length : right) - 1];
    const b = edges[right < 0 ? 0 : right];
    const left = (theta - a.angle + turn) % turn;
    const remaining = (b.angle - theta + turn) % turn;
    const radius =
      (a.r * b.r * Math.sin(left + remaining)) / (b.r * Math.sin(remaining) + a.r * Math.sin(left));

    const next = points.findIndex((v) => v.angle > angle);
    const p = points[(next <= 0 ? points.length : next) - 1];
    const q = points[next < 0 ? 0 : next];
    const span = q.angle - p.angle + (q.angle <= p.angle ? turn : 0);
    const u = ((angle - p.angle + turn) % turn) / span;
    const bridge = mix(p.radius, q.radius, smooth(u));

    // A broad shoulder joins nearby tastes. Empty sectors still turn in.
    const support = 1 / (1 + ((Math.min(u, 1 - u) * span) / 0.85) ** 4);
    return mix(radius, bridge, 0.68 * support);
  });
}

// Interpolate the offset from a measurement across the local triangles.
// The fourth coordinate prevents marks at seams between distant neighbors.
function tasteOffsets(positions: number[], planes: Geometry['planes']) {
  // Bucket by measured height. No stain extends beyond 17 model units.
  const buckets = new Map<number, ProfilePoint[]>();

  for (const plane of planes) {
    const row = Math.floor(plane.height / 18);

    for (let i = row - 1; i <= row + 1; i++) {
      buckets.set(i, [...(buckets.get(i) ?? []), ...plane.points]);
    }
  }

  const values = new Float32Array((positions.length / 3) * 4);

  for (let i = 0; i < positions.length; i += 3) {
    const start = (i / 3) * 4;
    let nearest = 54 * 54;
    const points = buckets.get(Math.floor(positions[i + 1] / 18)) ?? [];

    for (const point of points) {
      const x = positions[i] - point.x;
      const y = positions[i + 1] - point.y;
      const z = positions[i + 2] - point.z;
      const distance = x * x + y * y + z * z;

      if (distance >= nearest) continue;

      nearest = distance;
      values[start] = x;
      values[start + 1] = y;
      values[start + 2] = z;
    }

    values[start + 3] = Math.sqrt(nearest);
  }

  return new Float32BufferAttribute(values, 4);
}

export function ridgedBody(model: Geometry) {
  const planes = model.planes
    .filter((p) => p.points.length)
    .map((p) => ({ ...p, points: [...p.points].sort((a, b) => a.angle - b.angle) }))
    .sort((a, b) => a.height - b.height);

  if (!planes.length) return;

  const last = planes[planes.length - 1].height;
  const extent = Math.max(last, 1);
  const angles = sampling(planes);

  const count = angles.length;
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const distances: number[] = [];
  const profiles = planes.map((plane) => contour(angles, plane));

  const rows = Math.max(4, Math.min(40, Math.floor(240 / planes.length)));
  function ring(radius: number[], y: number, distance: number, cap = 0, petals = 0) {
    const base = positions.length / 3;
    angles.forEach((angle, i) => {
      const relief = petals * Math.cos(6 * angle - 6.4 + 0.5 * Math.sin(3 * angle));
      const p = polar(angle, radius[i], y + relief);
      positions.push(p.x, p.y, p.z);
      uv.push(cap, y / extent);
      distances.push(distance);

      if (!base) return;

      const k = base - count + i;
      const n = base - count + ((i + 1) % count);
      indices.push(k, k + count, n, n, k + count, n + count);
    });
  }

  for (let group = 0; group < planes.length - 1; group++) {
    const lower = planes[group].height;
    const upper = planes[group + 1].height;

    for (let j = 0; j < rows; j++) {
      const u = j / rows;
      const y = mix(lower, upper, u);
      const distance = Math.min(y - lower, upper - y);
      const blend = mix(u, smooth(u), 0.56);
      const radius = angles.map((angle, i) => {
        const t = y / extent;
        const flute = Math.cos(6 * angle - 6.4 * t + 0.5 * Math.sin(3 * angle));
        const between = Math.sin(Math.PI * u) ** 2;
        const folded = mix(profiles[group][i], profiles[group + 1][i], blend);
        const ridge = 4 * (1 - Math.exp(-distance / 7));
        return Math.max(
          0.6,
          folded +
            Math.min(1, folded / 70) *
              (-ridge + between * (4 - 7 * flute + 1.4 * Math.sin(3 * angle + 12 * t))),
        );
      });
      ring(radius, y, distance);
    }
  }

  // The last measured line is the shoulder. Close the reference dome.
  const crown = profiles[profiles.length - 1];
  const rise = planes.length === 1 ? 12 : 28;

  for (let j = 0; j <= 32; j++) {
    const u = j / 33;
    ring(
      crown.map((r) => r * (1 - u)),
      last + rise * (1 - (1 - u) ** 3),
      u * 132,
      Math.min(1, u * 2.7),
      (planes.length === 1 ? -3 : -8) * Math.sin(Math.PI * u) * (1 - u * u),
    );
  }

  const lastRing = positions.length / 3 - count;

  for (const top of [false, true]) {
    const pole = positions.length / 3;
    const offset = top ? lastRing : 0;
    positions.push(0, top ? last + rise : planes[0].height, 0);
    uv.push(1, top ? 1 : 0);
    distances.push(140);

    for (let i = 0; i < count; i++) {
      const k = offset + i;
      const n = offset + ((i + 1) % count);
      indices.push(pole, top ? n : k, top ? k : n);
    }
  }

  const clay = new BufferGeometry();
  clay.setIndex(indices);
  clay.setAttribute('position', new Float32BufferAttribute(positions, 3));
  clay.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  clay.setAttribute('toRidge', new Float32BufferAttribute(distances, 1));
  clay.setAttribute('toTaste', tasteOffsets(positions, planes));
  clay.computeVertexNormals();
  return clay;
}
