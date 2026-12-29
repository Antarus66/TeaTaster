import { maxRadius, turn, type Plane } from '@/shared/models/profile';
import { color } from 'd3';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { clamp, matches, type Projection } from '@/design-system/profile/projection/projection';
import {
  blue,
  cream,
  gold,
  ink,
  noise,
  paper,
} from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import {
  drawPools,
  type PoolCanvas,
} from '@/design-system/wheels/designs/RipplePools/profile/pool';

type Pigment = { wash: string; ink: string };

// Keep the grain, silhouette and orientation tied to the aroma as the reading changes.
const shapes = [
  'M-17 1Q-16-5-7-10Q1-14 10-10Q17-5 16 3Q13 11 2 12Q-15 13-17 1Z',
  'M-16 5Q-16-4-10-10Q-4-13 6-10Q15-9 17-1Q16 6 8 10Q-3 15-12 10Z',
  'M-16-1Q-10-11-3-12Q7-13 14-6Q18 1 11 9Q6 13-7 11Q-19 6-16-1Z',
  'M-16 0Q-16-8-4-11L5-12Q13-10 15-2Q18 6 6 11Q-6 14-13 8Z',
];

function grain(c: CanvasRenderingContext2D, seed: number, alpha: number) {
  c.fillStyle = cream;

  for (let i = 0; i < 29; i++) {
    const n = seed + i * 7;
    c.globalAlpha = alpha * (0.13 + noise(n + 1) * 0.53);
    c.fillRect(noise(n) * 30 - 15, noise(n + 2) * 21 - 11, 0.5 + noise(n + 3), 0.83);
  }

  c.globalAlpha = alpha * 0.72;
  c.strokeStyle = cream;
  c.lineWidth = 0.86;
  c.stroke(new Path2D('M-13-3Q-9-9-2-9 M-2-8L2-8'));
  c.globalAlpha = alpha * (0.25 + 0.48 * noise(seed + 5));
  c.translate(noise(seed + 88) * 11 - 5, 0);
  c.rotate((noise(seed + 8) - 0.5) * 1.78);
  c.lineWidth = 1.65;
  c.stroke(new Path2D('M-10-13Q-5-7-6-4T-1 5L4 13'));
  c.lineWidth = 0.6;
  c.stroke(new Path2D('M-7-13Q-3-7-4-3T1 4L6 13M-4-2L3-6L7-12'));
}

function texture(
  c: CanvasRenderingContext2D,
  p: ProfilePoint,
  seed: number,
  alpha: number,
  pigment: Pigment,
) {
  if (p.recorded) {
    grain(c, seed, alpha);
  } else {
    // An unscored note shares the radius of four but has a pale, hatched stone.
    c.strokeStyle = pigment.ink;
    c.globalAlpha = alpha * 0.62;
    c.lineWidth = 1.2;

    for (let i = -25; i < 21; i += 4) {
      c.stroke(new Path2D(`M${i}-14l15 28`));
    }
  }
}

function shade(c: CanvasRenderingContext2D, seed: number) {
  const surface = c.createLinearGradient(-7, -11, 4, 11);
  surface.addColorStop(0, cream);
  surface.addColorStop(0.26, noise(seed) > 0.5 ? '#b5a28a' : '#9a9b88');
  surface.addColorStop(0.69, noise(seed) > 0.5 ? '#5d5351' : '#49585a');
  surface.addColorStop(1, ink);
  return surface;
}

const sharedSize = 6.5;
const singleSize = 10.5;

type Footprint = { size: number; neighbor?: ProfilePoint };

function stone(
  b: PoolCanvas,
  p: ProfilePoint,
  { size, neighbor }: Footprint,
  pigment: Pigment,
  focus?: ProfilePoint,
) {
  const { ctx: c, frame, alpha } = b;

  const { x, y } = frame.project(p);
  const related = focus?.id === p.id;
  const focused = related && focus.number === p.number;
  const seed = p.angle * 59;
  const shape = new Path2D(shapes[Math.floor(noise(seed) * shapes.length)]);
  const k = (frame.scale * size) / 16;
  c.save();
  c.translate(x, y);
  c.scale(k, k);

  if (neighbor) {
    // Let each half of a close pair extend away from its neighbor. Both measured
    // positions remain inside their stones, on opposite sides of the gap.
    const other = frame.project(neighbor);
    c.rotate(Math.atan2(other.y - y, other.x - x) - Math.PI / 2);
    c.translate(0, -7.5);
  } else {
    c.rotate((noise(seed + 2) - 0.5) * 2.12);
  }

  c.save();
  c.translate(2.4, 3.4);
  c.fillStyle = blue;
  c.globalAlpha = alpha * 0.48;
  c.fill(shape);
  c.restore();

  c.globalAlpha = alpha;

  // Follow the silhouette so the stone's grain or hatching stays visible.
  if (focused) {
    c.strokeStyle = gold;
    c.lineWidth = 3.3 + 5 / k;
    c.stroke(shape);
  }

  c.strokeStyle = related ? cream : paper;
  c.lineWidth = related ? 3.3 + 2.4 / k : 3.3;
  c.stroke(shape);
  c.fillStyle = p.recorded ? shade(c, seed) : paper;
  c.fill(shape);
  c.strokeStyle = ink;
  c.lineWidth = 1.5;
  c.stroke(shape);
  c.clip(shape);

  texture(c, p, seed, alpha, pigment);
  c.restore();
}

function rings(
  { ctx, frame, alpha }: PoolCanvas,
  point: ProfilePoint,
  size: number,
  pigment: Pigment,
  crowded: boolean,
) {
  const { x, y } = frame.project(point);
  const { scale } = frame;
  function circle(radius: number, tint: string, opacity: number, weight?: number) {
    ctx.beginPath();
    ctx.arc(x, y, radius * scale, 0, turn);
    ctx.globalAlpha = alpha * opacity;

    if (weight) {
      ctx.lineWidth = Math.max(0.35, weight * scale);
      ctx.strokeStyle = tint;
      ctx.stroke();
    } else {
      ctx.fillStyle = tint;
      ctx.fill();
    }
  }

  circle(size + 6, pigment.wash, 0.4);

  for (let i = 0; i < (crowded ? 2 : 4); i++) {
    const radius = size + 3.2 + i * 4.3;
    circle(radius + 1.4, cream, 0.89 - i * 0.1, 1.3);
    circle(radius, pigment.ink, 1 - i * 0.13, i ? 0.95 : 1.35);
  }
}

function footprint(p: ProfilePoint, points: readonly ProfilePoint[], crowded: boolean): Footprint {
  let size = crowded ? sharedSize : singleSize;
  let neighbor: ProfilePoint | undefined;
  let nextDistance = Infinity;

  for (const q of points) {
    const d = Math.hypot(p.x - q.x, p.z - q.z);

    if (d === 0) continue;

    size = Math.min(size, d * 0.45);

    if (d < 17 && !neighbor) neighbor = q;
    else nextDistance = Math.min(nextDistance, d);
  }

  if (neighbor && nextDistance > 29) {
    const distance = Math.hypot(p.x - neighbor.x, p.z - neighbor.z);
    return { size: Math.min(distance * 1.3, crowded ? 5.5 : 8), neighbor };
  }

  return { size: Math.max(2.4, size) };
}

function pigment(wash: string) {
  return { wash, ink: color(wash)?.darker(2.4).formatHex() ?? blue };
}

export function paintFlatPools(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  source: readonly Plane[],
  selection: Selection,
  tint: (id: string) => string,
  focus?: ProfilePoint,
) {
  const planes = source
    .map((plane) => ({
      ...plane,
      points: plane.points.filter((point) => matches(selection, point)),
    }))
    .filter((plane) => plane.points.length);

  if (!planes.length) return;

  const crowded = planes.length > 1;
  const points = planes.flatMap((plane) => plane.points);
  const marks = points.map((p) => ({
    p,
    pigment: pigment(tint(p.id)),
    footprint: footprint(p, points, crowded),
  }));
  const alpha = clamp(frame.unfold * 1.5) * (1 - clamp(frame.lift * 2.1));
  ctx.save();
  ctx.beginPath();
  ctx.arc(frame.cx, frame.cy, frame.scale * (maxRadius + 25), 0, turn);
  ctx.clip();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';

  const b = { ctx, frame, alpha };
  drawPools(b, planes);
  b.alpha = alpha * (crowded ? 0.27 : 1);

  for (const { p, footprint, pigment } of marks) rings(b, p, footprint.size, pigment, crowded);

  ctx.restore();
  b.alpha = clamp(frame.unfold * 1.5);

  // A coincident measurement must not cover the inspected stone.
  if (focus) marks.sort((a, b) => Number(a.p === focus) - Number(b.p === focus));

  for (const { p, footprint, pigment } of marks) {
    stone(b, p, footprint, pigment, focus);
  }
}

// Paint each level before the next surface. A raised stone faces the viewer,
// while its surrounding waves follow the tilt of the water.
export function paintRaisedStones(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  plane: Plane,
  selection: Selection,
  tint: (id: string) => string,
  focus?: ProfilePoint,
) {
  const points =
    focus && plane.points.includes(focus)
      ? [...plane.points.filter((p) => p !== focus), focus]
      : plane.points;

  for (const point of points) {
    const active = matches(selection, point);
    const alpha = active ? 1 : 0.15 * frame.lift;
    const footprint = { size: active && selection.kind !== 'all' ? 8 : sharedSize };
    stone({ ctx, frame, alpha }, point, footprint, pigment(tint(point.id)), focus);
  }
}
