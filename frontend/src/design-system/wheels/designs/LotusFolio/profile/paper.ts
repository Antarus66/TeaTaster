import { visibleStem } from '@/design-system/wheels/designs/LotusFolio/profile/occlusion';
import { petalGrain } from '@/design-system/wheels/designs/LotusFolio/profile/grain';
import type { ProfilePoint } from '@/shared/types/profile';
import type { ProfileSurface } from '@/design-system/profile/projection/surface';
import { edge } from '@/design-system/profile/styles/surfaces';
import { tokens } from '@/design-system/tokens';
import { polar, type Geometry, type Plane, type Vertex } from '@/shared/models/profile';
import type { Projection } from '@/design-system/profile/projection/projection';

const { muted, green, paper, star, ink } = tokens.color;

const rootDrop = 33;
const ribs = [-0.76, -0.5, -0.24, 0, 0.24, 0.5, 0.76];
const sides = [-1, ...ribs, 1];

export function stemPath(planes: readonly Plane[]): Vertex[] {
  const levels = planes.filter((plane) => plane.points.length).map((plane) => plane.height);
  const path: Vertex[] = [];

  for (let i = 1; i < levels.length; i++) {
    const start = levels[i - 1];
    const span = levels[i] - start;

    if (!span) continue;

    for (let j = path.length ? 1 : 0; j <= 20; j++) {
      const t = j / 20;
      path.push({ x: 5 * Math.sin(Math.PI * (i - 1 + t)), y: start + span * t - rootDrop, z: 0 });
    }
  }

  return path;
}

function brushes(ctx: CanvasRenderingContext2D, frame: Projection) {
  const { project, scale } = frame;
  function path(vertices: Vertex[]) {
    ctx.beginPath();

    for (const v of vertices) {
      const p = project(v);
      ctx.lineTo(p.x, p.y);
    }
  }
  function stroke(color: string, width: number, alpha: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = Math.max(0.55, width * scale);
    ctx.globalAlpha = alpha;
    ctx.stroke();
  }

  return { path, stroke, ctx, frame };
}

function petals(
  brush: ReturnType<typeof brushes>,
  grain: ReturnType<typeof petalGrain>,
  opacity: number,
  points: ProfilePoint[],
  labels: ReadonlyMap<string, { color: string }>,
  surfaces: Vertex[][][],
) {
  const { ctx, frame, path, stroke } = brush;
  function fill(color: string, alpha: number) {
    ctx.fillStyle = color;
    ctx.globalAlpha = opacity * alpha;
    ctx.fill();
  }
  const depth = (p: Vertex) => p.z * frame.basis.cosine - p.x * frame.basis.sine;
  points.sort((a, b) => depth(a) - depth(b));

  for (const point of points) {
    const color = labels.get(point.id)?.color || muted;
    const curve = (side: number) =>
      Array.from({ length: 33 }, (_, i) =>
        i === 0 ? polar(0, 0, point.y - rootDrop) : edge('lotus', point, i / 32, side),
      );
    const curves = sides.map(curve);
    surfaces.push(curves);
    const outline = [...curves[0], ...curves[curves.length - 1].slice().reverse()];
    path(outline);
    fill(paper, 1);
    fill(color, 0.72);

    if (grain) {
      ctx.globalCompositeOperation = 'luminosity';

      ctx.globalAlpha = opacity;
      grain(curves);
      ctx.globalCompositeOperation = 'source-over';
    }

    stroke(muted, 0.9, opacity * 0.65);

    for (const [i, side] of ribs.entries()) {
      path(curves[i + 1]);
      stroke(ink, side ? 0.55 : 0.95, opacity * (side ? 0.27 : 0.44));
    }
  }
}

function paintStem(
  { ctx, frame, path, stroke }: ReturnType<typeof brushes>,
  planes: readonly Plane[],
  surfaces: Vertex[][][],
) {
  const stem = stemPath(planes);

  if (!stem.length) return;

  ctx.save();
  // Keep the exposed connecting stroke clear of observation dots.
  const radius = 6 * frame.scale;

  for (const plane of planes) {
    for (const point of plane.points) {
      const { x, y } = frame.mark(point);

      if (Math.abs(x - frame.cx) > radius + 7 * frame.scale) continue;

      ctx.beginPath();
      ctx.rect(0, 0, frame.width, frame.height);
      ctx.moveTo(x + radius, y);
      ctx.arc(x, y, radius, 0, Math.PI * 2, true);
      ctx.clip();
    }
  }

  for (const section of visibleStem(frame, stem, surfaces)) {
    path(section);
    stroke(green, 2.6, frame.lift * 0.62);
  }

  ctx.restore();
}

export function lotusSurface(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  model: Geometry,
  tile?: HTMLImageElement,
): ProfileSurface {
  const { project, scale, lift } = frame;
  const brush = brushes(ctx, frame);
  const { path, stroke } = brush;

  const grain = tile && petalGrain(ctx, frame, tile);
  const surfaces: Vertex[][][] = [];

  return (_ctx, _frame, plane, labels, opacity, trace) => {
    const points = plane.points.filter((p) => !trace || p.id === trace);

    if (opacity && points.length) petals(brush, grain, opacity, points, labels, surfaces);

    if (lift && plane === model.planes.at(-1)) paintStem(brush, model.planes, surfaces);

    if (!opacity || !points.length) return;

    const root = polar(0, 0, plane.height - rootDrop);

    for (let i = 0; i < 15; i++) {
      const tip = polar(
        (i * Math.PI * 2) / 15,
        14 + 3 * (i % 3),
        plane.height - 4 + 5 * Math.sin(i * 2),
      );
      path([root, tip]);
      stroke(star, 1.4, opacity * 0.84);
      const { x, y } = project(tip);
      ctx.beginPath();
      ctx.arc(x, y, 2.4 * scale, 0, 2 * Math.PI);
      ctx.globalAlpha = opacity;
      ctx.fillStyle = star;
      ctx.fill();
    }
  };
}
