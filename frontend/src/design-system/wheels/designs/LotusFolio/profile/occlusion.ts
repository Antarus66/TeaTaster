import type { Projection } from '@/design-system/profile/projection/projection';
import type { Vertex } from '@/shared/models/profile';

type Sample = { x: number; y: number; depth: number };
type Triangle = [Sample, Sample, Sample];

// The orthographic projection preserves barycentric coordinates and depth.
export function visibleStem(frame: Projection, stem: Vertex[], petals: Vertex[][][]) {
  const { cosine, sine, tilt, rise } = frame.basis;
  function sample(vertex: Vertex): Sample {
    return {
      ...frame.project(vertex),
      depth: (vertex.z * cosine - vertex.x * sine) * rise + vertex.y * tilt,
    };
  }
  const triangles: Triangle[] = [];

  for (const curves of petals) {
    const mesh = curves.map((curve) => curve.map(sample));

    for (let i = 1; i < mesh.length; i++) {
      for (let j = 1; j < mesh[i].length; j++) {
        triangles.push([mesh[i - 1][j - 1], mesh[i - 1][j], mesh[i][j]]);
        triangles.push([mesh[i - 1][j - 1], mesh[i][j], mesh[i][j - 1]]);
      }
    }
  }

  function hidden(p: Sample) {
    return triangles.some(([a, b, c]) => {
      if (
        p.x < Math.min(a.x, b.x, c.x) ||
        p.x > Math.max(a.x, b.x, c.x) ||
        p.y < Math.min(a.y, b.y, c.y) ||
        p.y > Math.max(a.y, b.y, c.y)
      ) {
        return false;
      }

      const bx = b.x - a.x;
      const by = b.y - a.y;
      const cx = c.x - a.x;
      const cy = c.y - a.y;
      const area = bx * cy - by * cx;

      if (Math.abs(area) < 1e-8) return false;

      const t = ((p.x - a.x) * cy - (p.y - a.y) * cx) / area;
      const s = ((p.y - a.y) * bx - (p.x - a.x) * by) / area;
      const r = 1 - t - s;
      return r >= 0 && s >= 0 && t >= 0 && r * a.depth + t * b.depth + s * c.depth > p.depth + 0.01;
    });
  }
  const lines: Vertex[][] = [];
  let line: Vertex[] = [];

  for (let i = 1; i < stem.length; i++) {
    const a = stem[i - 1];
    const b = stem[i];
    const start = sample(a);
    const end = sample(b);
    const steps = Math.max(1, Math.ceil(Math.hypot(end.x - start.x, end.y - start.y) * 2));

    for (let j = 0; j <= steps; j++) {
      const t = j / steps;
      const vertex = {
        x: a.x + (b.x - a.x) * t,
        y: a.y + (b.y - a.y) * t,
        z: a.z + (b.z - a.z) * t,
      };

      if (hidden(sample(vertex))) {
        if (line.length > 1) lines.push(line);

        line = [];
      } else {
        line.push(vertex);
      }
    }
  }

  if (line.length > 1) lines.push(line);

  return lines;
}
