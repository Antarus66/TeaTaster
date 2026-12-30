import type {
  Labels,
  Plane,
  PaintPoint,
  ProfileSurface,
} from '@/design-system/profile/projection/surface';
import { lotusSurface } from '@/design-system/wheels/designs/LotusFolio/profile/paper';
import {
  paintMist,
  type CreateRelief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/draw';
import { drawBeadedFall } from '@/design-system/wheels/designs/RipplePools/profile/beadedFall';
import { paintTrace } from '@/design-system/profile/projection/trace';
import type { AromaTrace } from '@/design-system/wheels/rendering/trace';
import { glazedLeaders } from '@/design-system/wheels/designs/GlazedCup/profile/leaders';
import type { Glaze } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { paintBase } from '@/design-system/wheels/designs/GlazedCup/profile/draw';
import { paintPearls } from '@/design-system/wheels/designs/GlazedCup/profile/pearl';
import { maxRadius, polar, turn, type Geometry, type Vertex } from '@/shared/models/profile';
import type { ProfilePoint, ProfileState } from '@/shared/types/profile';

import type { TastingStyle } from '@/design-system/profile/styles/catalog';
import { paintCitrus } from '@/design-system/wheels/designs/Citrus/profile';
import {
  paintFlatPools,
  paintRaisedStones,
} from '@/design-system/wheels/designs/RipplePools/profile/stones';
import { paintSurface } from '@/design-system/profile/styles/surfaces';
import { paintWatercolor } from '@/design-system/wheels/designs/InkCurrents/profile/watercolor';
import { tokens } from '@/design-system/tokens';
import {
  clamp,
  matches,
  type Mark,
  type Projection,
  type XY,
} from '@/design-system/profile/projection/projection';
import { leaders, type Level } from '@/design-system/profile/projection/annotations';

export type { ProfileSurface } from '@/design-system/profile/projection/surface';

const { green, paper, panel, ink, muted } = tokens.color;

// Every face, wash and point comes from the same outer leaves as the label map.
type Drawing = ReturnType<typeof drawing> & {
  labels: Labels;
  selection: ProfileState['selection'];
  group?: number;
  trace?: string;
};

function drawing(ctx: CanvasRenderingContext2D, frame: Projection) {
  const { project, scale } = frame;

  function path(vertices: readonly Vertex[], close = true) {
    ctx.beginPath();

    for (const v of vertices) {
      const p = project(v);
      ctx.lineTo(p.x, p.y);
    }

    if (close) ctx.closePath();
  }

  function fill(color: string, alpha: number) {
    ctx.fillStyle = color;
    ctx.globalAlpha = clamp(alpha);
    ctx.fill();
  }

  function stroke(color: string, thickness: number, alpha: number) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.globalAlpha = clamp(alpha);
    ctx.stroke();
  }

  function ring(radius: number, y: number, opacity: number, dashed = false) {
    path(Array.from({ length: 192 }, (_, i) => polar((i * turn) / 192, radius, y)));

    if (dashed) ctx.setLineDash([3 * scale, 4 * scale]);

    stroke(dashed ? green : muted, (dashed ? 1 : 0.6) * scale, opacity);
    ctx.setLineDash([]);
  }

  function dot(center: XY, r: number) {
    ctx.beginPath();
    ctx.arc(center.x, center.y, r, 0, turn);
  }

  return { ctx, frame, path, fill, stroke, ring, dot };
}

function drawGrid(
  { frame, ring, path, stroke, fill, group, trace, labels }: Drawing,
  model: Geometry,
  reveal: number,
) {
  const { lift, scale } = frame;
  const flat = (1 - lift) ** 3;

  if (flat > 0) ring(maxRadius, 0, flat * 0.36 * reveal, true);

  if (lift > 0) {
    for (const radius of [maxRadius * 0.42, maxRadius * 0.72, maxRadius]) {
      ring(radius, 0, lift * 0.44);
    }

    for (let i = 0; i < 12; i++) {
      path([polar((i * turn) / 12, 38, 0), polar((i * turn) / 12, maxRadius + 5, 0)], false);
      stroke(muted, 0.55 * scale, lift * 0.25);
    }

    const alpha = lift ** 3 * (group ? 0.21 : trace ? 0.38 : 1);

    for (const wash of model.washes) {
      for (const tint of wash.tints) {
        path(tint.path);
        fill(labels.get(tint.id)!.color, alpha * tint.opacity);
      }

      for (const line of wash.lines) {
        path(line);
        stroke(green, 0.78 * scale, alpha * 0.29);
      }
    }
  }
}

function drawSurface(
  { frame, ctx, ring, path, fill, stroke, labels }: Drawing,
  plane: Plane,
  strong: boolean,
  emphasis: number,
  body: number,
) {
  const { lift, scale } = frame;

  if (emphasis > 0 && plane.outline.length) {
    if (strong && lift) ring(maxRadius, plane.height, lift * 0.4, true);

    path(plane.outline);
    fill(panel, body * (0.18 + 0.45 * lift));
    fill(green, body * 0.045);
    ctx.save();
    ctx.clip();

    for (const { id, root, ridge, side, clockwise } of plane.faces) {
      const color = labels.get(id)!.color;
      path([root, ...side]);
      fill(color, body * (clockwise ? 0.5 : 0.86));
      path([ridge, ...side]);
      fill(color, body * (clockwise ? 0.28 : 0.64));

      if (clockwise) {
        path([root, side[0], side[side.length - 1]]);
        fill(paper, body * 0.24);
        path([root, side[0]], false);
        stroke(paper, 0.85 * scale, body * 0.76);
      }

      path(side, false);
      stroke(color, 6 * scale, body * 0.95);
    }

    ctx.restore();
    path(plane.outline);
    stroke(
      strong || !lift ? green : ink,
      (strong ? 2.1 : 1.45) * scale,
      emphasis * (strong ? 0.98 : lift ? 0.89 : 0.66),
    );
  }
}

function drawPoints(
  { frame, dot, fill, stroke, labels, selection, trace }: Drawing,
  plane: Plane,
  strong: boolean,
  marks: Mark[],
  surfaceMarks: boolean,
  paintPoint?: PaintPoint | void,
) {
  const { width, scale, lift, unfold } = frame;

  for (const point of plane.points) {
    const active = matches(selection, point);

    if (!active && lift === 0) continue;

    const mark = { point, ...frame.mark(point), ...labels.get(point.id)! };
    marks.push(mark);

    if (surfaceMarks) continue;

    const focus = active && !!trace;
    const alpha = (active ? 1 : 0.15 * lift) * clamp(unfold * 3);
    const r = (focus ? 6.7 : strong ? 4.25 : 3.55 + 0.25 * lift) * scale * (width < 560 ? 1.09 : 1);

    if (focus) {
      dot(mark, r + 5 * scale);
      fill(paper, alpha * 0.91);
      stroke(green, 1.5 * scale, alpha);
    }

    if (paintPoint) {
      paintPoint(mark, r, alpha);
      continue;
    }

    dot(mark, r + 0.85 * scale);
    fill(ink, alpha);
    dot(mark, r);
    fill(mark.color, alpha);
    dot(mark, r * 0.43);
    fill(ink, alpha);
  }
}

function drawAnnotations(
  { ctx, frame, stroke, dot, selection, group }: Drawing,
  marks: Mark[],
  slots: Level[],
  names: boolean,
  stones: boolean,
  hover?: ProfilePoint,
  glazed = false,
) {
  const { height } = frame;

  if (names) {
    const annotate = glazed ? glazedLeaders : leaders;
    annotate(ctx, frame, marks, selection, hover?.id);
  }

  if (hover && !stones) {
    for (const mark of marks) {
      if (mark.point.id === hover.id) {
        dot(mark, mark.point === hover ? 10 : 8);
        stroke(paper, 4, 1);
        stroke(green, 2, 1);
      }
    }
  }

  if (slots.length && frame.columns === 1) {
    if (glazed && names) return;

    if (names) {
      ctx.beginPath();
      ctx.moveTo(slots[0].x, slots[0].y);
      ctx.lineTo(slots[0].x, slots[slots.length - 1].y);
      stroke(tokens.color.controlLine, 0.8, 0.6);
    } else {
      ctx.setLineDash([2, 4]);

      for (const slot of slots) {
        ctx.beginPath();
        ctx.moveTo(Math.min(slot.anchor.x + 8, slot.x - 34), clamp(slot.anchor.y, 5, height - 5));
        ctx.lineTo(slot.x - 20, slot.y);
        ctx.lineTo(slot.x - 13, slot.y);
        stroke(slot.number === group ? green : muted, 0.9, 0.7);
      }
    }
  }
}

export function paint(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  model: Geometry,
  state: ProfileState,
  labels: Labels,
  slots: Level[],
  hover?: ProfilePoint,
  appearance: {
    style: TastingStyle;
    glaze?: Glaze;
    links?: AromaTrace;
    surface?: ProfileSurface;
    surfaceMarks?: boolean;
    paperTile?: HTMLImageElement;
    preview?: boolean;
    relief?: ReturnType<CreateRelief>;
  } = { style: 'classic' },
) {
  const { style, glaze, links } = appearance;
  const { width, height, lift, unfold } = frame;
  const { selection } = state;
  const group = 'number' in selection ? selection.number : undefined;
  const trace = 'id' in selection ? selection.id : undefined;
  const flat = (1 - lift) ** 3;
  const reveal = style === 'shino' ? unfold : clamp((unfold - 0.62) / 0.38);
  const marks: Mark[] = [];
  ctx.save();
  ctx.clearRect(0, 0, width, height);
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  const canvas: Drawing = { ...drawing(ctx, frame), labels, selection, group, trace };

  if (style === 'citrus') {
    const observations = paintCitrus(
      { ...canvas, links, mesh: state.mesh ?? false },
      model,
      reveal,
      hover,
    );
    // Attach each leader to its strongest visible tip, keeping hit testing in
    // drawing order when different infusions happen to share a radius.
    const ordered = [...observations].sort(
      (a, b) => b.point.level - a.point.level || b.point.y - a.point.y,
    );
    drawAnnotations(canvas, ordered, slots, state.names, false, hover);
    ctx.restore();
    return observations;
  }

  if (glaze) {
    paintBase(ctx, frame, glaze, !!appearance.preview);

    if (links) {
      for (const pair of links.pairs) paintTrace(ctx, frame, pair, links.ink);
    }

    const pearls = paintPearls(ctx, frame, glaze, labels);
    drawAnnotations(canvas, pearls, slots, state.names, false, hover, true);
    ctx.restore();

    return pearls;
  }

  const surface =
    appearance.surface ??
    (style === 'lotus' ? lotusSurface(ctx, frame, model, appearance.paperTile) : undefined);
  const contours = style === 'classic' || style === 'minimalist' || style === 'shino';
  const mist =
    style === 'cloudy-mountains'
      ? paintMist(ctx, frame, model, labels, selection, reveal, appearance.relief)
      : undefined;

  if (!surface && contours) {
    drawGrid(canvas, model, reveal);
  }

  const stones = style === 'ripple';
  const tint = (id: string) => labels.get(id)!.color;

  if (stones && lift < 0.5) {
    paintFlatPools(ctx, frame, model.planes, selection, tint, hover);
  }

  appearance.surface?.ground?.(ctx, frame);

  // Paint points with their plane. Later planes must occlude earlier points.
  for (const plane of model.planes) {
    const pair = links?.pairs.find(({ to }) => to.number === plane.number);

    if (links && pair) {
      if (stones) drawBeadedFall(ctx, frame, pair);
      else paintTrace(ctx, frame, pair, links.ink);
    }

    const strong = !!group && group === plane.number;
    const weight = !group || strong ? 1 : 0.15 * lift;
    const emphasis = weight * reveal * (trace ? 0.4 : 1);
    const body = emphasis * (!trace && !group && model.planes.length > 1 ? 1 - 0.78 * flat : 1);

    let paintPoint: PaintPoint | void = undefined;

    if (mist) {
      paintPoint = mist;
    } else if (surface) {
      ctx.save();
      paintPoint = surface(
        ctx,
        frame,
        plane,
        labels,
        weight * reveal * (!group && model.planes.length > 1 ? 1 - 0.64 * flat : 1),
        trace,
      );
      ctx.restore();
    } else if (contours) {
      drawSurface(canvas, plane, strong, emphasis, body);
    } else if (style !== 'brush' && style !== 'cloudy-mountains' && style !== 'lotus') {
      const isolated = stones && state.view === 'tower' ? undefined : trace;
      const points = isolated ? plane.points.filter((p) => p.id === isolated) : plane.points;
      const opacity = weight * reveal * (!group && model.planes.length > 1 ? 1 - 0.64 * flat : 1);
      paintSurface(ctx, frame, style, points, isolated ? [] : plane.outline, tint, opacity);
    }

    if (stones && lift >= 0.5) paintRaisedStones(ctx, frame, plane, selection, tint, hover);

    drawPoints(canvas, plane, strong, marks, stones || !!appearance.surfaceMarks, paintPoint);
  }

  drawAnnotations(canvas, marks, slots, state.names, stones, hover);
  ctx.restore();

  // Brush washes span planes and sit behind every measured point and label.
  if (style === 'brush') paintWatercolor(ctx, frame, marks, selection, reveal);

  return marks;
}
