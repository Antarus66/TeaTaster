import {
  maxRadius,
  mix,
  polar,
  smooth,
  turn,
  type Plane,
  type Vertex,
} from '@/shared/models/profile';
import {
  blue,
  cream,
  gold,
  jade,
  vermilion,
  lakeWash,
} from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import type { ProfilePoint } from '@/shared/types/profile';
import type { Projection } from '@/design-system/profile/projection/projection';

export type PoolCanvas = {
  ctx: CanvasRenderingContext2D;
  frame: Projection;
  alpha: number;
};

// Each gap is a radial curve. It meets both stones with a level tangent, including
// at the north seam. A single stone gets one complete, symmetric return.
export function coastline(points: readonly ProfilePoint[]): Vertex[] {
  const shore: Vertex[] = [];
  points.forEach((start, i) => {
    const end = points[(i + 1) % points.length];
    const span = end.angle - start.angle + (end.angle > start.angle ? 0 : turn);
    const steps = Math.max(12, Math.ceil(span * 72));
    const dip = 0.84 * (span ** 2 / (span ** 2 + 1.98 ** 2));
    shore.push(start);

    for (let j = 1; j < steps; j++) {
      const t = j / steps;
      const r = mix(start.radius, end.radius, smooth(t));
      const radius = r * (1 - dip * Math.sin(Math.PI * t) ** 2);
      shore.push(polar(start.angle + span * t, radius, start.y));
    }
  });
  return shore;
}

const colors = [blue, jade, vermilion, gold, '#536880', '#72574c'];

function layer(b: PoolCanvas, plane: Plane, multiple: boolean) {
  const vertices = coastline(plane.points);
  const path = new Path2D();
  const center = b.frame.project(polar(0, 0, plane.height));
  const pigment = multiple ? colors[((plane.number ?? 1) - 1) % colors.length] : blue;
  let radius = 0;
  let clearance = maxRadius;

  for (const point of vertices) {
    const { x, y } = b.frame.project(point);
    path.lineTo(x - center.x, y - center.y);
    const length = Math.hypot(point.x, point.z);
    radius = Math.max(radius, length);
    clearance = Math.min(clearance, length);
  }

  path.closePath();
  return { path, center, pigment, radius, clearance };
}

type Layer = ReturnType<typeof layer>;

function wash(b: PoolCanvas, lake: Layer, multiple: boolean) {
  const { ctx, alpha, frame } = b;
  const { center, path, radius } = lake;
  // The same wash at the same coordinates makes the overlap deepen equally
  // regardless of the order in which the infusions are painted.
  const r = (multiple ? maxRadius : radius) * frame.scale;
  ctx.save();
  ctx.translate(center.x, center.y);
  const water = ctx.createLinearGradient(0.69 * r, -0.75 * r, -0.64 * r, 0.69 * r);
  ctx.globalAlpha = alpha * (multiple ? 0.38 : 0.93);
  ctx.fillStyle = lakeWash(water, multiple);
  ctx.fill(path);
  ctx.restore();
}

// Scale about the wheel origin, never the bounding box of an individual shape.
// Thus every ray meets the bands at exactly equal intervals up to the shoreline.
function contours(b: PoolCanvas, lake: Layer, multiple: boolean) {
  const { ctx, frame, alpha } = b;
  const { center, path, pigment, radius } = lake;
  const count = multiple ? 6 : Math.max(5, Math.round(radius / 11));
  ctx.save();
  ctx.translate(center.x, center.y);

  for (let i = 1; i < count; i++) {
    const ratio = i / count;
    ctx.save();
    ctx.scale(ratio, ratio);
    ctx.lineWidth = Math.max(0.55, frame.scale * (i % 4 ? 0.83 : 1.25)) / ratio;
    ctx.globalAlpha = alpha * (multiple ? 0.57 : 0.87);
    ctx.strokeStyle = multiple
      ? i % 2
        ? cream
        : pigment
      : ratio < 0.68
        ? cream
        : i % 2
          ? jade
          : blue;
    ctx.stroke(path);
    ctx.restore();
  }

  ctx.restore();
}

function edge(b: PoolCanvas, lake: Layer, multiple: boolean) {
  const { ctx, alpha, frame } = b;
  const { center, path, pigment } = lake;
  ctx.save();
  ctx.translate(center.x, center.y);
  ctx.lineWidth = frame.scale * (multiple ? 2.8 : 4);
  ctx.globalAlpha = alpha * (multiple ? 0.54 : 0.95);
  ctx.strokeStyle = cream;
  ctx.stroke(path);
  ctx.strokeStyle = pigment;
  ctx.lineWidth = frame.scale * (multiple ? 1.42 : 2.05);
  ctx.globalAlpha = alpha;
  ctx.stroke(path);
  ctx.restore();
}

function leaf(b: PoolCanvas, clearance: number) {
  const { ctx, alpha, frame } = b;
  const size = Math.min(1, clearance / 30) * frame.scale;
  ctx.save();
  ctx.translate(frame.cx, frame.cy);
  ctx.scale(size, size);
  ctx.rotate(-0.2);
  ctx.globalAlpha = alpha;
  ctx.fillStyle = jade;
  ctx.strokeStyle = blue;
  ctx.lineWidth = 1.1;
  const blade = new Path2D('M-16 7Q-9-11 20-12Q10 7-16 7Z');
  ctx.fill(blade);
  ctx.stroke(blade);
  ctx.fillStyle = blue;
  ctx.fill(new Path2D('M-16 7Q10 7 20-12Q8-4-16 7Z'));
  ctx.strokeStyle = cream;
  ctx.stroke(new Path2D('M-22 10Q-4 3 19-12M-9 4L-6-4M-2 0L2-7M6-5L10-10M-2 0L6 0M5-5L13-6'));
  ctx.restore();
}

export function drawPools(b: PoolCanvas, planes: readonly Plane[]) {
  if (!planes.length) return;

  const multiple = planes.length > 1;
  const lakes = planes.map((p) => layer(b, p, multiple));

  // All washes go beneath all lines. No later infusion paints over an earlier shore.
  for (const lake of lakes) wash(b, lake, multiple);

  for (const lake of lakes) contours(b, lake, multiple);

  for (const lake of lakes) edge(b, lake, multiple);

  leaf(b, Math.min(...lakes.map((lake) => lake.clearance)));
}
