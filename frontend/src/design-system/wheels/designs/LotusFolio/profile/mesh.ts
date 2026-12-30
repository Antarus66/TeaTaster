import type { Projection, XY } from '@/design-system/profile/projection/projection';
import type { Vertex } from '@/shared/models/profile';

type Sample = XY & { u: number; v: number; depth: number };
type Raster = {
  size: number;
  depth: Float32Array;
  shade: (index: number, u: number, v: number) => void;
};

// Interpolate in the projected triangle. The camera is orthographic, so the
// same weights locate both the fibre and its depth on the curved sheet.
function triangle(target: Raster, a: Sample, b: Sample, c: Sample) {
  const bx = b.x - a.x;
  const by = b.y - a.y;
  const cx = c.x - a.x;
  const cy = c.y - a.y;
  const area = bx * cy - by * cx;

  if (Math.abs(area) < 1e-8) return;

  const left = Math.ceil(Math.min(a.x, b.x, c.x));
  const top = Math.ceil(Math.min(a.y, b.y, c.y));
  const right = Math.floor(Math.max(a.x, b.x, c.x));
  const bottom = Math.floor(Math.max(a.y, b.y, c.y));

  for (let y = top; y <= bottom; y++) {
    for (let x = left; x <= right; x++) {
      const t = ((x - a.x) * cy - (y - a.y) * cx) / area;
      const s = ((y - a.y) * bx - (x - a.x) * by) / area;
      const r = 1 - t - s;

      if (r < -1e-8 || s < -1e-8 || t < -1e-8) continue;

      const index = y * target.size + x;
      const depth = r * a.depth + t * b.depth + s * c.depth;

      if (depth <= target.depth[index]) continue;

      target.depth[index] = depth;
      target.shade(index, r * a.u + t * b.u + s * c.u, r * a.v + t * b.v + s * c.v);
    }
  }
}

export function projectGrain(
  target: Raster,
  frame: Projection,
  curves: Vertex[][],
  density: number,
) {
  const { cosine, sine, tilt, rise } = frame.basis;
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;

  // Offset each bloom on the same sheet without involving the camera.
  const offset = curves[0][0].y;
  function sample(vertex: Vertex): Sample {
    const { x, y } = frame.project(vertex);
    left = Math.min(left, x);
    top = Math.min(top, y);
    right = Math.max(right, x);
    bottom = Math.max(bottom, y);
    const depth = (vertex.z * cosine - vertex.x * sine) * rise + vertex.y * tilt;
    return { x, y, depth, u: vertex.x, v: vertex.z + offset };
  }
  const mesh = curves.map((curve) => curve.map(sample));
  const scale = Math.min(density, (target.size - 2) / Math.max(right - left, bottom - top));
  // Align samples with device pixel centres to avoid a second filtering pass.
  left = Math.floor(left * scale) / scale;
  top = Math.floor(top * scale) / scale;
  const width = Math.ceil((right - left) * scale) + 1;
  const height = Math.ceil((bottom - top) * scale) + 1;
  target.depth.fill(-Infinity, 0, target.size * height);

  for (const [i, curve] of mesh.entries()) {
    for (const [j, p] of curve.entries()) {
      p.x = (p.x - left) * scale - 0.5;
      p.y = (p.y - top) * scale - 0.5;

      if (!i || !j) continue;

      const previous = mesh[i - 1];
      triangle(target, previous[j - 1], previous[j], p);
      triangle(target, previous[j - 1], p, curve[j - 1]);
    }
  }

  return { left, top, width, height, scale };
}
