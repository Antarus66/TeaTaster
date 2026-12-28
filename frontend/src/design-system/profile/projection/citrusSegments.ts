import { mix, smooth, type Vertex } from '@/shared/models/profile';
import type { Projection, XY } from '@/design-system/profile/projection/projection';

// Coordinates in a segment's own plane, measured along and across its tip.
// The painted fruit and every mesh section use these exact two cubic edges.
function segment(frame: Projection, tip: Vertex) {
  function at(along: number, across: number) {
    return frame.project({
      x: tip.x * along - tip.z * across,
      z: tip.z * along + tip.x * across,
      y: tip.y,
    });
  }

  return {
    root: at(0.22, 0),
    left: at(0.51, -0.234),
    shoulder: at(0.74, -0.13),
    tip: frame.project(tip),
    right: at(0.62, 0.296),
    base: at(0.33, 0.196),
  };
}

type Segment = ReturnType<typeof segment>;

function outline(ctx: CanvasRenderingContext2D, shape: Segment) {
  const { root, left, shoulder, tip, right, base } = shape;
  ctx.moveTo(root.x, root.y);
  ctx.bezierCurveTo(left.x, left.y, shoulder.x, shoulder.y, tip.x, tip.y);
  ctx.bezierCurveTo(right.x, right.y, base.x, base.y, root.x, root.y);
  ctx.closePath();
}

export function paintSegment(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  point: Vertex,
  color: string,
) {
  const shape = segment(frame, point);
  const { root, tip } = shape;
  const wash = ctx.createLinearGradient(root.x, root.y, tip.x, tip.y);
  wash.addColorStop(0, color + '42');
  wash.addColorStop(0.68, color + 'bb');
  wash.addColorStop(1, color + 'f0');
  ctx.beginPath();
  outline(ctx, shape);
  ctx.fillStyle = wash;
  ctx.fill();

  if (frame.lift) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 0.85 * frame.lift;
    ctx.stroke();
  }
}

// Sample matching positions along both edges, including the measured tip.
// This keeps the longitudinal threads on the peel even as the camera turns.
function edge(a: XY, b: XY, c: XY, d: XY, t: number) {
  const u = 1 - t;
  const at = (axis: 'x' | 'y') =>
    u ** 3 * a[axis] + 3 * u ** 2 * t * b[axis] + 3 * u * t ** 2 * c[axis] + t ** 3 * d[axis];
  return { x: at('x'), y: at('y') };
}

function threads({ root, left, shoulder, tip, right, base }: Segment) {
  return [
    root,
    edge(root, left, shoulder, tip, 0.38),
    edge(root, left, shoulder, tip, 0.72),
    tip,
    edge(tip, right, base, root, 0.28),
    edge(tip, right, base, root, 0.62),
  ];
}

// Height is linear while radial displacement follows smoothstep. Projecting
// before interpolation is exact because this camera is orthographic.
export function thread(ctx: CanvasRenderingContext2D, a: XY, b: XY, rise: number) {
  ctx.bezierCurveTo(a.x, a.y - rise / 3, b.x, b.y + rise / 3, b.x, b.y);
}

function membrane(ctx: CanvasRenderingContext2D, a: Segment, b: Segment, rise: number) {
  ctx.beginPath();
  ctx.moveTo(a.root.x, a.root.y);
  ctx.bezierCurveTo(a.left.x, a.left.y, a.shoulder.x, a.shoulder.y, a.tip.x, a.tip.y);
  thread(ctx, a.tip, b.tip, rise);
  ctx.bezierCurveTo(b.shoulder.x, b.shoulder.y, b.left.x, b.left.y, b.root.x, b.root.y);
  thread(ctx, b.root, a.root, -rise);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(a.tip.x, a.tip.y);
  ctx.bezierCurveTo(a.right.x, a.right.y, a.base.x, a.base.y, a.root.x, a.root.y);
  thread(ctx, a.root, b.root, rise);
  ctx.bezierCurveTo(b.base.x, b.base.y, b.right.x, b.right.y, b.tip.x, b.tip.y);
  thread(ctx, b.tip, a.tip, -rise);
  ctx.closePath();
  ctx.fill();
}

export function paintSegmentMesh(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  from: Vertex,
  to: Vertex,
  pigment: string,
  trace?: string,
) {
  const lower = segment(frame, from);
  const upper = segment(frame, to);
  const rise = lower.tip.y - frame.project({ ...from, y: to.y }).y;
  const steps = Math.max(3, Math.min(14, Math.round(((to.y - from.y) * frame.scale) / 7)));
  ctx.fillStyle = pigment + '1c';
  membrane(ctx, lower, upper, rise);
  ctx.beginPath();

  for (let i = 1; i < steps; i++) {
    const t = i / steps;
    const s = smooth(t);
    const tip = { x: mix(from.x, to.x, s), y: mix(from.y, to.y, t), z: mix(from.z, to.z, s) };
    outline(ctx, segment(frame, tip));
  }

  ctx.lineWidth = 0.7;
  ctx.strokeStyle = pigment + '78';
  ctx.stroke();
  ctx.beginPath();
  const ends = threads(upper);

  for (const [index, start] of threads(lower).entries()) {
    ctx.moveTo(start.x, start.y);
    thread(ctx, start, ends[index], rise);
  }

  ctx.strokeStyle = pigment + 'a8';
  ctx.stroke();

  if (!trace) return;

  ctx.beginPath();
  ctx.moveTo(lower.tip.x, lower.tip.y);
  thread(ctx, lower.tip, upper.tip, rise);
  ctx.strokeStyle = trace;
  ctx.lineWidth = 2.5;
  ctx.stroke();
}
