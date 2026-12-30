import { BufferGeometry, Float32BufferAttribute } from 'three';
import { polar, turn } from '@/shared/models/profile';
import { sceneGeometry } from '@/design-system/wheels/rendering/scene';
import { shinoData } from '@stories/profile/shino';

export type Form = 'stone' | 'bloom' | 'cut';
export const model = sceneGeometry({ data: shinoData, style: 'shino' });
const points = model.planes.flatMap((plane) => plane.points);
const height = model.planes.at(-1)!.height;
const { sin, cos, exp, pow, abs } = Math;

// Broad pressure from nearby measurements shapes the clay. Inspection marks
// stay on the original bearings, radii and heights, independent of the skin.
function pressure(angle: number, y: number) {
  let load = 0;
  let mass = 0;

  for (const p of points) {
    const weight = exp(6 * (cos(p.angle - angle) - 1) - 0.5 * ((p.y - y) / 68) ** 2);
    load += weight * (p.radius - 130);
    mass += weight;
  }

  return load / (mass + 0.24) + 10 * (Math.min(2, mass) - 1);
}

function section(form: Form, a: number, t: number) {
  const u = a + 0.42 * t;
  const hand = 2.4 * sin(3 * a + 9 * t) + 1.2 * sin(8 * a - 13 * t) + 0.62 * cos(13 * a + 19 * t);
  const relief = pressure(a, t * height);

  if (form === 'bloom') {
    const flute = pow(0.5 + 0.5 * cos(6 * a - 6.4 * t + 0.5 * sin(3 * a)), 2);
    return 125 + 36 * sin(Math.PI * t) - 42 * flute + 1.05 * relief + hand;
  }

  if (form === 'cut') {
    // Intersect planes as if trimming a leather-hard blank with a paddle.
    let edge = 220;

    for (let i = 0; i < 7; i++) {
      const bearing = (i * turn) / 7 + 0.18 + 0.09 * sin(i * 5);
      const offset = 136 + 34 * cos(3 * i) * (t - 0.5);
      edge = Math.min(edge, offset / Math.max(0.01, cos(a - bearing)));
    }

    return edge + relief * 0.41 + hand * 0.62;
  }

  const corner = pow(abs(cos(u)) ** 3 + abs(sin(u)) ** 3, -1 / 3);
  return (128 + 16 * sin(3.9 * t) - 17 * sin(7 * t + 1.25)) * corner + relief * 0.66 + hand;
}

export function sculpt(form: Form) {
  const count = 288;
  const rows = 184;
  const positions: number[] = [];
  const indices: number[] = [];
  const surface: number[] = [];
  const cap = form === 'cut' ? 0.045 : form === 'bloom' ? 0.19 : 0.13;

  for (let j = 0; j <= rows; j++) {
    const v = j / rows;
    const distance = Math.min(v, 1 - v);
    const bend = Math.max(0, 1 - distance / cap);
    const round = cos((bend * Math.PI) / 2);
    const rise = cap * (1 - sin((bend * Math.PI) / 2)) * 0.65;
    const t =
      bend > 0
        ? v < 0.5
          ? rise
          : 1 - rise
        : ((v - 0.35 * cap) / (1 - 0.7 * cap)) * (1 - 1.3 * cap) + 0.65 * cap;

    for (let i = 0; i < count; i++) {
      const a = (i * turn) / count;
      const foot = 1 - (form === 'cut' ? 0.14 : 0.25) * exp(-t * 15);
      const shoulder = form === 'cut' ? 0.78 : form === 'bloom' ? 0.23 : 0.52;
      const closure = v < 0.5 ? 0.78 : shoulder;
      const r = section(form, a, t) * (closure + (1 - closure) * round) * foot;
      const lift = form === 'bloom' ? 12 : 4;
      const y = t * height + t ** 4 * (lift * sin(3 * a + 1) + 3 * cos(5 * a));
      const p = polar(a, r, y);
      positions.push(p.x + 7 * sin(6 * t), p.y, p.z + 5 * sin(9 * t));
      surface.push(bend, t);

      if (j === 0) continue;

      const b = (j - 1) * count;
      const k = b + i;
      const n = b + ((i + 1) % count);
      indices.push(k, k + count, n, n, k + count, n + count);
    }
  }

  // Close both ends with shared rings and a single pole, including the underside.
  for (const top of [false, true]) {
    const ring = top ? count * rows : 0;
    const pole = positions.length / 3;
    positions.push(0, top ? height + (form === 'cut' ? 0 : 7) : 0, 0);
    surface.push(1, top ? 1 : 0);

    for (let i = 0; i < count; i++) {
      const k = ring + i;
      const n = ring + ((i + 1) % count);
      indices.push(pole, top ? n : k, top ? k : n);
    }
  }

  const clay = new BufferGeometry();
  clay.setAttribute('position', new Float32BufferAttribute(positions, 3));
  clay.setAttribute('uv', new Float32BufferAttribute(surface, 2));
  clay.setIndex(indices);
  clay.computeVertexNormals();
  return clay;
}
