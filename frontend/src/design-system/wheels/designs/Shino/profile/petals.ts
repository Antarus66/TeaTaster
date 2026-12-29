import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import type { Projection } from '@/design-system/profile/projection/projection';
import { polar, turn, type Vertex } from '@/shared/models/profile';
import type { ProfilePoint } from '@/shared/types/profile';

// Each surface is a projected set of three-dimensional coordinates. The scene
// owns the measured points, label positions, camera, occlusion and hit testing.
type Brush = ReturnType<typeof tools>;
type Color = string | CanvasGradient;
const iron = '#733e26';
const rust = '#b76236';
const white = '#fff9e9';
export const sample = (n: number, point: (t: number) => Vertex) =>
  Array.from({ length: n + 1 }, (_, i) => point(i / n));
const dot = (a: number, b: number) => Math.sin(a * 13.141 + b * 79.52) * 43758.5453;
const noise = (a: number, b: number) => dot(a, b) - Math.floor(dot(a, b));

export function tools(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  opacity: number,
  y: number,
) {
  const { project, scale, lift } = frame;
  function path(vertices: readonly Vertex[], color: Color, alpha: number, width = 0) {
    ctx.beginPath();

    for (const p of vertices) {
      const v = project(p);
      ctx.lineTo(v.x, v.y);
    }

    ctx.globalAlpha = Math.min(1, alpha * opacity);

    if (width) {
      ctx.lineWidth = Math.max(0.4, scale * width);
      ctx.strokeStyle = color;
      ctx.stroke();
    } else {
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
  }
  function gradient(start: Vertex, end: Vertex, colors: string[]) {
    const a = project(start);
    const b = project(end);
    const ramp = ctx.createLinearGradient(a.x, a.y, b.x, b.y);
    colors.forEach((value, i) => ramp.addColorStop(i / (colors.length - 1), value));
    return ramp;
  }
  function flecks(
    points: readonly Vertex[],
    count: number,
    color: string,
    size: number,
    alpha: number,
    seed = y,
  ) {
    if (!points.length) return;

    ctx.fillStyle = color;
    ctx.globalAlpha = opacity * alpha;
    ctx.beginPath();

    for (let i = 0; i < count; i++) {
      const p = points[Math.floor(noise(i, seed + 2) * points.length)];
      const k = 0.91 + 0.1 * noise(i, 8);
      const v = project({ x: p.x * k, y: p.y, z: p.z * k });
      const r = (0.15 + noise(i, 1) ** 4) * size * scale;
      ctx.moveTo(v.x + r, v.y);
      ctx.arc(v.x, v.y, r, 0, turn);
    }

    ctx.fill();
  }
  function ring(r: number, dy = 0, start = 0, end = turn) {
    return sample(144, (t) => {
      const a = start + t * (end - start);
      return polar(a, r * (1 + 0.012 * Math.sin(5 * a + y) + 0.008 * Math.cos(9 * a)), y + dy);
    });
  }
  return { path, gradient, flecks, ring, y, lift };
}

export function poolShape(p: ProfilePoint, k: number, lift: number) {
  return sample(68, (t) => {
    const a = turn * t;
    const r = p.radius * (0.54 + 0.43 * Math.cos(a) * k);
    const s = Math.sin(a) * k * Math.min(p.radius * 0.27, 32) * (1 + 0.3 * Math.cos(a));
    const v = polar(p.angle, r, p.y + 3 * lift * Math.sin(a));
    return { ...v, x: v.x + Math.cos(p.angle) * s, z: v.z + Math.sin(p.angle) * s };
  });
}

function milk(
  b: Brush,
  edge: readonly Vertex[],
  points: readonly ProfilePoint[],
  color: (id: string) => string,
  fired = false,
  separate = false,
) {
  const { gradient, path, lift, y, flecks } = b;
  const skin = (k: number, drop: number) =>
    edge.map((p) => ({ x: p.x * k, z: p.z * k, y: y - drop }));
  const glaze = gradient(polar(5, 160, y), polar(2, 160, y), [
    '#c39368',
    '#fffbe8',
    '#ede3cd',
    '#fdf7e6',
    '#d19a6c',
  ]);

  if (lift && separate) {
    for (const depth of [10, 8, 6, 4, 2, 0]) {
      const tint =
        depth === 10 ? '#916149' : depth >= 6 ? '#c9a487' : depth >= 2 ? '#ecd4af' : glaze;
      path(skin(1 - depth * 0.006, depth), tint, lift * 0.82);
    }
  }

  if (lift && !separate) {
    path(skin(0.91, 21), iron, 0.58 * lift);

    for (let i = 10; i > 0; i--) {
      path(skin(1 - i * 0.009, 2 * i), i === 10 ? rust : i > 7 ? '#bf926f' : '#e0c49d', 0.7 * lift);
    }
  }

  if (!separate) {
    path(edge, glaze, fired ? 0.62 : 0.82);
    path(skin(0.94, 0), white, 0.89, 2.4);
  }

  for (const p of points) {
    const pool = (k: number) => poolShape(p, k, lift);

    if (fired) {
      const pigment = color(p.id);
      const wash = gradient(polar(p.angle, 0, y), p, [white, pigment, pigment, pigment]);

      if (separate && lift) path(pool(1.02), wash, 0.52 * lift);

      for (const spread of [1.035, 1, 0.965, 0.925, 0.86, 0.73, 0.63]) {
        path(pool(spread), wash, 0.22);
      }

      if (!separate) path(pool(0.94), white, 0.41, 1.3);

      // An untracked session changes height on save. Keep its painted flecks fixed.
      flecks(pool(0.93), 44, white, 1.1, 0.78, p.number === undefined ? 0 : y);
      continue;
    }

    path(pool(1), gradient(polar(p.angle, 0, y), p, [white, color(p.id), color(p.id)]), 0.89);
    path(pool(0.85), white, 0.45, 1.3);
    path(pool(0.63), color(p.id), 0.53);
  }

  if (separate) return;

  path(edge, iron, fired ? 0.53 : 0.78, fired ? 1.26 : 1.65);
  flecks(edge, 340, iron, 1.2, 0.46);
  flecks(edge, 160, white, 1.1, 0.85);
}

export function petals(fired: boolean, separate = false): ProfileSurface {
  return (ctx, frame, plane, labels, opacity, trace) => {
    const points = plane.points.filter((p) => !trace || p.id === trace);

    if (!points.length || !opacity) return;

    const b = tools(ctx, frame, opacity, plane.height);
    const outline = trace
      ? separate
        ? poolShape(points[0], 1.03, frame.lift)
        : b.ring(points[0].radius + 4)
      : plane.outline;
    milk(b, outline, points, (id) => labels.get(id)!.color, fired, separate);
  };
}
