import type { Geometry } from '@/shared/models/profile';
import type { Selection } from '@/shared/types/profile';
import type { Projection, Mark } from '@/design-system/profile/projection/projection';
import { tokens } from '@/design-system/tokens';
import {
  layers,
  type Labels,
  type Relief,
} from '@/design-system/wheels/designs/CloudyMountains/profile/model';
import { paintPlan } from '@/design-system/wheels/designs/CloudyMountains/profile/ink';

type Pen = CanvasRenderingContext2D;
export type { CreateRelief } from '@/design-system/wheels/designs/CloudyMountains/profile/model';
export function loadRelief() {
  return import('@/design-system/wheels/designs/CloudyMountains/profile/volume/render').then(
    (module) => module.createRelief,
  );
}

export function paintMist(
  ctx: Pen,
  frame: Projection,
  model: Geometry,
  labels: Labels,
  selection: Selection,
  reveal: number,
  names: boolean,
  relief?: Relief,
  draft = false,
) {
  const { lift, scale, cx, cy, basis } = frame;

  if (lift < 1 && reveal > 0) {
    const { cosine, sine, tilt } = basis;
    ctx.save();
    ctx.transform(
      scale * cosine,
      -scale * tilt * sine,
      scale * sine,
      scale * tilt * cosine,
      cx,
      cy,
    );
    ctx.globalAlpha = reveal * (1 - lift) ** 2;
    paintPlan(
      ctx,
      layers(model, labels, selection).flatMap((layer) => layer.points),
      names,
    );
    ctx.restore();
  }

  if (lift > 0) relief?.(ctx, frame, draft || lift < 1);

  return (mark: Mark, radius: number, opacity: number) => {
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.beginPath();
    ctx.arc(mark.x, mark.y, Math.max(radius, (5.1 - 0.8 * lift) * scale), 0, 2 * Math.PI);
    ctx.fillStyle = mark.color;
    ctx.fill();
    ctx.strokeStyle = tokens.color.panel;
    ctx.lineWidth = 2.7 * scale;
    ctx.stroke();
    ctx.strokeStyle = tokens.color.ink;
    ctx.lineWidth = 1.02 * scale;
    ctx.stroke();
    ctx.restore();
  };
}
