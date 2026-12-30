import type { Aroma } from '@/shared/models/wheel';
import { mix, type Geometry } from '@/shared/models/profile';
import type { ProfilePoint, Selection } from '@/shared/types/profile';
import { citrusInk } from '@/design-system/wheels/designs/Citrus/wheel/Citrus/print/ink';
import {
  paintSegment,
  paintSegmentMesh,
} from '@/design-system/wheels/designs/Citrus/profile/citrusSegments';
import {
  paintPerimeter,
  paintSurfaceMesh,
} from '@/design-system/wheels/designs/Citrus/profile/citrusSurface';
import type { AromaTrace } from '@/design-system/wheels/rendering/trace';
import { paintTrace } from '@/design-system/profile/projection/trace';
import {
  clamp,
  matches,
  type Projection,
  type Mark,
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
  mesh: boolean;
  links?: AromaTrace;
  ctx: CanvasRenderingContext2D;
  frame: Projection;
  selection: Selection;
  labels: Map<string, { name: string; color: string }>;
};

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

    if (ink.mesh && frame.lift && selection.kind === 'all') {
      const wash = model.washes.find((layer) => layer.upper === plane.number);

      if (wash) paintSurfaceMesh(ctx, frame, wash, washColor(wash.lower, last), ink.labels);
    }

    const isolated = selection.kind === 'group' && selection.number === plane.number;

    if (frame.lift && (selection.kind === 'all' || isolated)) {
      ctx.globalAlpha = frame.lift;
      paintPerimeter(ctx, frame, plane, washColor(plane.number, last));
    }

    const pair = ink.links?.pairs.find(({ to }) => to.number === plane.number);

    if (frame.lift && pair && ink.links) {
      ctx.globalAlpha = frame.lift;

      if (ink.mesh) paintSegmentMesh(ctx, frame, pair.from, pair.to, ink.links.ink.body);

      paintTrace(ctx, frame, pair, ink.links.ink);
    }

    for (const point of plane.points) {
      const active = matches(selection, point);
      const context = selection.kind === 'group' ? 0.065 * frame.lift : 0.065;
      const color = ink.labels.get(point.id)!.color;
      ctx.globalAlpha = (active ? mix(0.76, 0.96, frame.lift) : context) * reveal;
      paintSegment(ctx, frame, point, color);
    }
  }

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
