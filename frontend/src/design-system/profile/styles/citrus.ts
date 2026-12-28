import type { Aroma } from '@/shared/models/wheel';
import { polar, mix, type Geometry, type Plane, type Vertex } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { citrusInk } from '@/design-system/organisms/AromaCircle/Citrus/print/ink';
import { deep } from '@/design-system/organisms/AromaCircle/Flowing/glaze/ink';
import {
  clamp,
  matches,
  type Projection,
  type Mark,
  type XY,
} from '@/design-system/profile/projection/projection';

// A subgroup's wash is printed behind its caption. Uncolored leaf markers take
// the parent family's pinned pigment, while an explicit leaf color wins.
export function citrusPigment(leaf: Aroma) {
  return leaf.raw.color || leaf.parent.parent?.getColor() || leaf.getColor();
}

// Match the six-layer print. Longer or shorter tastings sample the same scale
// by recorded number so filtering a series never recolors its remaining layers.
const pigments = citrusInk.washes;
function washColor(number: number | undefined, last: number) {
  const ratio = ((number ?? 1) - 1) / Math.max(1, last - 1);
  return pigments[Math.round(clamp(ratio) * (pigments.length - 1))];
}

type Ink = {
  ctx: CanvasRenderingContext2D;
  frame: Projection;
  selection: Selection;
  labels: Map<string, { name: string; color: string }>;
};

function path(ctx: CanvasRenderingContext2D, points: XY[]) {
  ctx.beginPath();
  points.forEach(({ x, y }, i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
  ctx.closePath();
}
function contour({ ctx, frame }: Ink, layer: Plane, scale = 1) {
  path(
    ctx,
    layer.outline.map((v) => frame.project({ x: v.x * scale, y: v.y, z: v.z * scale })),
  );
}

// The broad and narrow impressions of each leaf meet exactly at the observation.
function blade({ ctx, frame }: Ink, p: ProfilePoint, color: string) {
  const position = (t: number, d: number) => {
    const v = polar(p.angle, p.radius * t, p.y);
    const offset = p.radius * d;
    return frame.project({
      x: v.x + Math.cos(p.angle) * offset,
      z: v.z + Math.sin(p.angle) * offset,
      y: p.y,
    });
  };
  const bend = 0.026;
  const root = position(0.22, 0);
  const tip = position(1, 0);
  const wash = ctx.createLinearGradient(root.x, root.y, tip.x, tip.y);
  wash.addColorStop(0, color + '24');
  wash.addColorStop(0.82, color + 'ab');
  wash.addColorStop(1, color + 'ec');
  ctx.beginPath();
  ctx.moveTo(root.x, root.y);
  function curve(a: XY, b: XY, c: XY) {
    ctx.bezierCurveTo(a.x, a.y, b.x, b.y, c.x, c.y);
  }
  curve(position(0.51, -0.26 + bend), position(0.74, -0.13), tip);
  curve(position(0.62, 0.27 + bend), position(0.33, 0.17 + bend), root);
  ctx.fillStyle = wash;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 0.85;
  ctx.stroke();
  ctx.save();
  ctx.clip();
  ctx.beginPath();
  ctx.moveTo(root.x, root.y);
  curve(position(0.32, bend), position(0.72, bend * 0.56), tip);

  ctx.strokeStyle = citrusInk.vein;
  ctx.lineWidth = 0.72;
  ctx.stroke();
  ctx.restore();
}

function impression(ink: Ink, layer: Plane, color: string) {
  const { ctx, frame } = ink;
  const alpha = Math.round(mix(28, 81, frame.lift)).toString(16);

  contour(ink, layer);
  ctx.fillStyle = color + alpha;
  ctx.fill();
  ctx.strokeStyle = color;
  ctx.lineWidth = 1.35;
  ctx.stroke();

  ctx.save();
  ctx.clip();

  for (const p of layer.points) blade(ink, p, color);

  ctx.restore();
  contour(ink, layer, 0.974);
  ctx.lineWidth = 0.8;
  ctx.strokeStyle = citrusInk.edge;
  ctx.stroke();
}

type Ribbon = Geometry['washes'][number];

function ribbons({ ctx, frame, labels }: Ink, join: Ribbon, last: number) {
  const color = washColor(join.lower, last);
  ctx.save();
  ctx.globalAlpha *= frame.lift;
  ctx.lineWidth = Math.max(0.65, frame.scale * 0.78);
  ctx.strokeStyle = color + '55';

  for (const line of join.lines) {
    path(ctx, line.map(frame.project));
    ctx.stroke();
  }

  for (const tint of join.tints) {
    path(ctx, tint.path.map(frame.project));
    ctx.fillStyle = labels.get(tint.id)?.color ?? color;
    ctx.globalAlpha = tint.opacity * 0.92 * frame.lift;
    ctx.fill();
  }

  ctx.restore();
}

function stem({ frame, ctx }: Ink, from: Vertex, to: Vertex, color: string, weight: number) {
  const a = frame.project(from);
  const b = frame.project(to);
  ctx.beginPath();
  ctx.moveTo(a.x, a.y);
  ctx.bezierCurveTo(a.x, (a.y + b.y) * 0.5, b.x, (a.y + b.y) * 0.5, b.x, b.y);
  ctx.lineWidth = weight;
  ctx.strokeStyle = color;
  ctx.stroke();
}

function connections(ink: Ink, model: Geometry) {
  const { ctx, frame, labels, selection } = ink;
  ctx.globalAlpha = frame.lift;
  const weight = 'id' in selection ? 2.5 : 1;

  // A ribbon requires two consecutive populated infusions. Each individual
  // trace additionally requires observations of the same aroma on both.
  for (const join of model.washes) {
    const lower = model.planes.find((plane) => plane.number === join.lower);
    const upper = model.planes.find((plane) => plane.number === join.upper);

    if (!lower || !upper) continue;

    const origins = new Map(lower.points.map((point) => [point.id, point]));

    for (const point of upper.points) {
      const previous = origins.get(point.id);

      if (!previous || !matches(selection, point) || !matches(selection, previous)) continue;

      stem(ink, previous, point, deep(labels.get(point.id)!.color), weight);
    }
  }
}

function layers(ink: Ink, model: Geometry, last: number, reveal: number) {
  const { frame, ctx, selection } = ink;
  ctx.save();

  if (frame.lift < 1) {
    // Let the fruit show inside level one, then lift away from it.
    const inset = 31 * frame.scale * (1 - frame.lift);
    ctx.beginPath();
    ctx.rect(0, 0, frame.width, frame.height);
    ctx.moveTo(frame.cx + inset, frame.cy);
    ctx.arc(frame.cx, frame.cy, inset, 0, Math.PI * 2, true);
    ctx.clip('evenodd');
  }

  for (const plane of model.planes) {
    if (!plane.points.length) continue;

    const active = plane.points.some((point) => matches(selection, point));
    const opacity = 'id' in selection ? 0.25 : mix(0.71, 0.96, frame.lift);
    const context = selection.kind === 'group' ? 0.065 * frame.lift : 0.065;
    ctx.globalAlpha = (active ? opacity : context) * reveal;

    if (frame.lift && selection.kind === 'all') {
      const join = model.washes.find((wash) => wash.upper === plane.number);

      if (join) ribbons(ink, join, last);
    }

    impression(ink, plane, washColor(plane.number, last));
  }

  if (frame.lift) connections(ink, model);

  ctx.restore();
}

function marker(ink: Ink, mark: Mark, last: number, hover?: ProfilePoint) {
  const { frame, ctx, selection } = ink;
  const { x, y, point, color } = mark;
  const active = matches(selection, point);
  const focused = hover === point || (active && 'id' in selection);
  const r = (focused ? 7 : 5) * clamp(frame.scale * 0.88, 0.7, 1.2);
  ctx.globalAlpha = (active || hover === point ? 1 : 0.18) * clamp(frame.unfold * 3);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, 2 * Math.PI);
  ctx.fillStyle = color;
  ctx.fill();
  ctx.strokeStyle = citrusInk.point;
  ctx.lineWidth = 1.6;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, r + 0.85, 0, 2 * Math.PI);
  ctx.strokeStyle = focused ? citrusInk.focus : washColor(point.number, last);
  ctx.lineWidth = focused ? 2 : 1;
  ctx.stroke();
}

export function paintCitrus(ink: Ink, model: Geometry, reveal: number, hover?: ProfilePoint) {
  const { ctx, frame, selection, labels } = ink;
  const last = model.planes.at(-1)?.number ?? 1;
  const marks: Mark[] = [];

  if (reveal) layers(ink, model, last, reveal);

  for (const plane of model.planes) {
    if (!frame.lift && selection.kind === 'group' && selection.number !== plane.number) continue;

    for (const point of plane.points) {
      const mark = { point, ...frame.mark(point), ...labels.get(point.id)! };
      marks.push(mark);
      marker(ink, mark, last, hover);
    }
  }

  ctx.globalAlpha = 1;
  return marks;
}
