import type { Geometry, Plane, Vertex } from '@/shared/models/profile';
import { thread } from '@/design-system/wheels/designs/Citrus/profile/citrusSegments';
import type { Projection } from '@/design-system/profile/projection/projection';

type Wash = Geometry['washes'][number];

function ring(ctx: CanvasRenderingContext2D, frame: Projection, vertices: readonly Vertex[]) {
  const first = frame.project(vertices[0]);
  ctx.moveTo(first.x, first.y);

  for (let i = 1; i < vertices.length; i++) {
    const xy = frame.project(vertices[i]);
    ctx.lineTo(xy.x, xy.y);
  }

  ctx.closePath();
}

export function paintPerimeter(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  plane: Plane,
  color: string,
) {
  ctx.beginPath();
  ring(ctx, frame, plane.outline);
  ctx.fillStyle = color + '2e';
  ctx.fill();
  ctx.lineWidth = 1.1;
  ctx.strokeStyle = color + 'cc';
  ctx.stroke();
}

export function paintSurfaceMesh(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  wash: Wash,
  color: string,
  labels: ReadonlyMap<string, { color: string }>,
) {
  for (const tint of wash.tints) {
    ctx.beginPath();
    ring(ctx, frame, tint.path);
    ctx.fillStyle = labels.get(tint.id)!.color;
    ctx.globalAlpha = frame.lift * tint.opacity * 0.68;
    ctx.fill();
  }

  ctx.globalAlpha = frame.lift;
  ctx.beginPath();

  for (const line of wash.lines) ring(ctx, frame, line);

  ctx.lineWidth = 0.72;
  ctx.strokeStyle = color + '60';
  ctx.stroke();
  ctx.beginPath();

  // Project cubic controls vertically so each thread follows the same
  // smooth radial interpolation as the cross-sections at uniform heights.
  for (const [from, to] of wash.threads ?? []) {
    const start = frame.project(from);
    const end = frame.project(to);
    const rise = start.y - frame.project({ ...from, y: to.y }).y;
    ctx.moveTo(start.x, start.y);
    thread(ctx, start, end, rise);
  }

  ctx.strokeStyle = color + '64';
  ctx.stroke();
}
