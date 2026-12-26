import type { ProfilePoint } from '@/domain/profile/contracts';

export type Vertex = Readonly<{ x: number; y: number; z: number }>;
export const turn = 2 * Math.PI;
export const mix = (a: number, b: number, t: number) => a + (b - a) * t;
export const smooth = (t: number) => t * t * (3 - 2 * t);

export function polar(angle: number, radius: number, y: number): Vertex {
  return { x: radius * Math.sin(angle), y, z: -radius * Math.cos(angle) };
}

function handle(p: Vertex, angle: number, length: number): Vertex {
  return { x: p.x + length * Math.cos(angle), y: p.y, z: p.z + length * Math.sin(angle) };
}

function cubic(p: Vertex, a: Vertex, b: Vertex, q: Vertex, t: number): Vertex {
  const u = 1 - t;
  const at = (axis: 'x' | 'z') =>
    u ** 3 * p[axis] + 3 * u ** 2 * t * a[axis] + 3 * u * t ** 2 * b[axis] + t ** 3 * q[axis];
  return { x: at('x'), y: p.y, z: at('z') };
}

// Shallow folds. Work in the infusion plane so a camera move cannot alter the
// valley. Blend *depth* once, never whole curves (which can add a second dip).
function fold(p: ProfilePoint, q: ProfilePoint, span: number) {
  const d = (span * 360) / turn;
  const m = Math.min(p.radius, q.radius);
  const a = smooth(Math.min(1, Math.abs(180 - d) / 45));
  const b = 0.57 * a;

  if (d >= 180 - 1e-10) {
    // At and beyond a half turn, return around the missing side. At the
    // bisector both flanks have the same positive radius and zero slope.
    const clearance = 0.105 + 0.2625 * Math.exp((180 - d) / 37);
    return (u: number) => {
      const t = (1 - Math.cos(turn * u)) / 2;
      const peak = u < 0.5 ? p.radius : q.radius;
      const flank = (f: number, width: number) =>
        mix(m * f, peak, (1 - t) / (1 - t + (d / width) ** 2 * t));
      return polar(p.angle + u * span, mix(flank(clearance, 99), flank(0.075, 68), b), p.y);
    };
  }

  const s = Math.sin(span / 2);
  const c = Math.cos(span / 2);
  const k = 0.49 * s;
  const base = m / (1 + (d / 30) ** 2);
  const depth = mix(m * (c + 0.75 * k * s), base + Math.min(8.5, 0.114 * (m - base)), b);

  if (p.radius !== q.radius) {
    // Monotone polar halves prevent overshoot even between adjacent 1 and 5.
    return (u: number) =>
      polar(
        p.angle + u * span,
        u < 0.5 ? mix(p.radius, depth, smooth(u * 2)) : mix(depth, q.radius, smooth(u * 2 - 1)),
        p.y,
      );
  }

  const angle = p.angle + span / 2;
  const low = polar(angle, depth, p.y);
  const shoulder = m * mix(k / 2, s * (0.31 - 0.12 * s ** 2), a);
  const reach = m * mix(0.5 * s - 0.25 * k * c, s * (0.33 + 0.05 * s ** 2), a);
  const start = handle(p, p.angle, shoulder);
  const before = handle(low, angle, -reach);
  const after = handle(low, angle, reach);
  const end = handle(q, q.angle, -shoulder);

  return (u: number) =>
    u < 0.5 ? cubic(p, start, before, low, 2 * u) : cubic(low, after, end, q, 2 * u - 1);
}

// Keep the exact peaks and the exact bisector. Subdivide long spans and
// tighten around curved shoulders until midpoint error is subpixel at 2×.
export function sampleGap(p: ProfilePoint, q: ProfilePoint): Vertex[] {
  const span = q.angle - p.angle + (q.angle > p.angle ? 0 : turn);
  const at = fold(p, q, span);
  const samples: Vertex[] = [p];

  function append(u: number, v: number, left: Vertex, right: Vertex, depth = 0) {
    const t = (u + v) / 2;
    const mid = at(t);
    const error = Math.hypot(mid.x - (left.x + right.x) / 2, mid.z - (left.z + right.z) / 2);
    // Near a peak or valley constrain the direction as well as position.
    // A very narrow 1 → 5 fold can turn sharply within a fraction of a pixel.
    const tangent = u === 0 || u === 0.5 ? left : v === 1 || v === 0.5 ? right : null;
    const dx = right.x - left.x;
    const dz = right.z - left.z;
    const steep =
      tangent &&
      Math.abs(tangent.x * dx + tangent.z * dz) >
        0.05 * Math.hypot(tangent.x, tangent.z) * Math.hypot(dx, dz);

    if (depth < 2 || (depth < 17 && (steep || error > 0.065 || (v - u) * span > turn / 144))) {
      append(u, t, left, mid, depth + 1);
      append(t, v, mid, right, depth + 1);
    } else {
      samples.push(right);
    }
  }

  const low = at(0.5);
  append(0, 0.5, p, low);
  append(0.5, 1, low, q);

  return samples;
}
