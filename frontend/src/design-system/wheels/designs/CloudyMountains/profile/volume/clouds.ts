import { mix, polar, turn, type Vertex } from '@/shared/models/profile';
import type { Mark, Layer } from '@/design-system/wheels/designs/CloudyMountains/profile/model';

// Each cloud is a union of solid balls swept along variable-width branches.
// Occlusion, volume and the changing silhouette all come from world geometry.
export type Billow = Vertex & { r: number; compression: number; color: string };

export function clouds(layers: readonly Layer[]) {
  const solid: Billow[] = [];
  // Use the original plane spacing even when an intermediate infusion is empty.
  const last = layers.find((layer) => (layer.number ?? 0) > 1);
  const step = last?.number ? last.height / (last.number - 1) : 85;
  const compression = Math.min(1, step / 85);
  let center = 0;
  const ball = (p: Vertex, r: number, color: string) => {
    if (r > 0.6) {
      solid.push({ ...p, y: center + (p.y - center) * compression, r, compression, color });
    }
  };
  function sweep(
    steps: number,
    color: string,
    curve: (t: number) => Vertex,
    width: (t: number) => number,
  ) {
    for (let i = 0; i <= steps; i++) ball(curve(i / steps), width(i / steps), color);
  }
  function head(p: Mark, long: number, side: number) {
    const angle = p.angle + 0.36;
    const local = (out: number, across: number, up: number) => ({
      x: p.x + long * (Math.sin(angle) * out + Math.cos(angle) * side * across),
      y: p.y + long * up,
      z: p.z + long * (-Math.cos(angle) * out + Math.sin(angle) * side * across),
    });
    const lobes = [
      [-0.45, -0.04, 0.04, 0.94],
      [-0.27, -0.78, 0.16, 0.62],
      [-0.93, 0.77, -0.2, 0.72],
      [0.32, 0.45, 0.05, 0.6],
      [0.26, -0.37, 0.45, 0.58],
      [-0.45, 0.31, 0.78, 0.62],
      [-0.66, -0.43, -0.51, 0.59],
      [-1.28, -0.35, 0.17, 0.57],
    ];

    for (const [x, z, y, r] of lobes) ball(local(x, z, y), r * long, p.color);

    // Sweep a narrowing spiral around the outer cheek of the cloud.
    // The turns occupy different depths and turn up at the end of the tail.
    if (long > 14) {
      sweep(
        50,
        p.color,
        (t) => {
          const arc = 0.29 * turn + 1.18 * turn * t;
          const radius = 0.94 * (1 - 0.83 * t);
          return local(
            0.32 + 0.45 * t + 0.14 * Math.sin(arc),
            0.32 + Math.cos(arc) * radius,
            0.14 + Math.sin(arc) * radius,
          );
        },
        (t) => long * (0.24 - 0.17 * t),
      );
    }

    sweep(
      46,
      p.color,
      (t) => {
        const a = t * turn * 0.95 + 0.7;
        return local(
          -0.56 + 0.65 * Math.sin(a),
          -0.8 - 1.6 * t,
          0.05 + Math.cos(a) * (0.63 - t * 0.36),
        );
      },
      (t) => long * (0.42 - 0.41 * t),
    );

    for (let j = 0; j < 7; j++) {
      const a = (turn * j) / 7;
      const d = 0.35 + 0.075 * Math.sin(j * 13 + p.angle * 7);
      ball(local(0.22, Math.cos(a) * 1.03, Math.sin(a) * 0.87), d * long, p.color);
    }
  }

  for (const layer of layers) {
    center = layer.height;
    const points = layer.points;

    for (const [i, p] of points.entries()) {
      const a = p.angle;
      const r = p.radius;
      const h = p.y;
      const color = p.color;
      const side = Math.sin(a * 7 + 0.4) > 0 ? 1 : -1;
      const q = points[(i + 1) % points.length];
      const span = (q.angle - a + turn) % turn;
      const phase = a * 7 + (layer.number ?? 1) * 1.41;
      const body = 18 + p.level * 3.35;
      sweep(
        13,
        color,
        (t) => polar(a + 0.18 * Math.sin(t * Math.PI), r * t, h + 9 * Math.sin(phase + t * 6)),
        (t) => body * (0.7 + 0.34 * Math.sin(3 * t) + 0.18 * Math.cos(phase + t * 12)),
      );

      if (points.length > 1) {
        const lobes = Math.max(2, Math.round((span * (r + q.radius)) / 56));
        sweep(
          lobes * 4,
          color,
          (t) => {
            const w = Math.sin(t * Math.PI) ** 2 * Math.min(1, span / 2.1);
            return polar(
              a + t * span,
              mix(r, q.radius, 0.5 - 0.5 * Math.cos(t * Math.PI)) * (1 - 0.53 * w) - 10,
              h + 11 * Math.sin(t * turn * 1.5 + phase),
            );
          },
          (t) => 19 + 7 * Math.sin(t * turn * lobes) + 3 * Math.cos(t * 7 + phase),
        );
      }

      head(p, body, side);
    }
  }

  return solid;
}
