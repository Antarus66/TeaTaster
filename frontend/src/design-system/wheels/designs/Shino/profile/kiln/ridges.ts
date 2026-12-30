import { BufferGeometry, Float32BufferAttribute } from 'three';
import { polar, turn, type Geometry } from '@/shared/models/profile';
import { contour } from '@/design-system/wheels/designs/Shino/profile/kiln/body/contours';
import { cup } from '@/design-system/wheels/designs/Shino/profile/kiln/body/cup';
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
// Interpolate the offset from a measurement across the local triangles.
// The fourth coordinate prevents marks at seams between distant neighbors.
function tasteOffsets(positions: number[], exterior: number, planes: Geometry['planes']) {
  // Bucket by measured height. No stain extends beyond 17 model units.
  const buckets = new Map<number, ProfilePoint[]>();

  for (const plane of planes) {
    const row = Math.floor(plane.height / 18);

    for (let i = row - 1; i <= row + 1; i++) {
      buckets.set(i, [...(buckets.get(i) ?? []), ...plane.points]);
    }
  }

  const values = new Float32Array((positions.length / 3) * 4);

  for (let i = 0; i < exterior; i += 3) {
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

  for (let i = (exterior / 3) * 4 + 3; i < values.length; i += 4) values[i] = 54;

  return new Float32BufferAttribute(values, 4);
}

export function ridgedBody(model: Geometry) {
  const planes = model.planes.filter((p) => p.points.length).sort((a, b) => a.height - b.height);

  if (!planes.length) return;

  const last = planes[planes.length - 1].height;
  const extent = Math.max(last, 1);
  const angles = sampling(planes);

  const count = angles.length;
  const positions: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const distances: number[] = [];
  const rings = cup(
    planes.map((plane) => ({ height: plane.height, radii: contour(angles, plane) })),
  );
  let exterior = 0;

  for (const { radii, height, gap, depth } of rings) {
    const base = positions.length / 3;
    angles.forEach((angle, i) => {
      const p = polar(angle, radii[i], height);
      positions.push(p.x, p.y, p.z);
      uv.push(-depth, height / extent);
      distances.push(gap);

      if (!base) return;

      const k = base - count + i;
      const n = base - count + ((i + 1) % count);

      // Use the same physical diagonal on both sides of the thin wall.
      if (depth > 0) indices.push(k, k + count, n + count, k, n + count, n);
      else indices.push(k, k + count, n, n, k + count, n + count);
    });

    if (!depth && height <= last + 17) exterior = positions.length;
  }

  const floor = rings[rings.length - 1];
  const lastRing = positions.length / 3 - count;

  for (const top of [false, true]) {
    const pole = positions.length / 3;
    const offset = top ? lastRing : 0;
    positions.push(0, top ? floor.height : planes[0].height, 0);
    uv.push(top ? -floor.depth : 1, top ? 1 : 0);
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
  clay.setAttribute('toTaste', tasteOffsets(positions, exterior, planes));
  clay.computeVertexNormals();
  return clay;
}
