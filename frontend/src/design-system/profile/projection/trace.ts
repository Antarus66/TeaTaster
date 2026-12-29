import type { AdjacentPair } from '@/shared/models/profile';
import type { Projection } from '@/design-system/profile/projection/projection';
import type { AromaTrace } from '@/design-system/wheels/rendering/trace';

export function paintTrace(
  ctx: Pick<
    CanvasRenderingContext2D,
    | 'save'
    | 'restore'
    | 'beginPath'
    | 'rect'
    | 'moveTo'
    | 'lineTo'
    | 'arc'
    | 'clip'
    | 'stroke'
    | 'lineWidth'
    | 'strokeStyle'
    | 'globalAlpha'
  >,
  frame: Projection,
  pair: AdjacentPair,
  { edge, body, light }: AromaTrace['ink'],
) {
  if (!frame.lift) return;

  const a = frame.mark(pair.from);
  const b = frame.mark(pair.to);
  const alpha = frame.lift ** 2;
  const unit = Math.max(0.66, frame.scale) * 1.28;

  ctx.save();
  // Keep the previous plane's measured mark visible underneath the new ink.
  ctx.beginPath();
  ctx.rect(0, 0, frame.width, frame.height);
  ctx.moveTo(a.x + 3 * unit, a.y);
  ctx.arc(a.x, a.y, 3 * unit, 0, 2 * Math.PI);
  ctx.clip('evenodd');

  function stroke(tint: string, thickness: number, strength: number) {
    ctx.beginPath();
    ctx.moveTo(a.x, a.y);
    ctx.lineTo(b.x, b.y);
    ctx.globalAlpha = alpha * strength;
    ctx.strokeStyle = tint;
    ctx.lineWidth = unit * thickness;
    ctx.stroke();
  }

  stroke(light, 3.4, 0.74);
  stroke(edge, 1.7, 0.9);
  stroke(body, 0.65, 0.8);
  ctx.restore();
}
