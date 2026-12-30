import type { Projection } from '@/design-system/profile/projection/projection';
import { maxRadius } from '@/shared/models/profile';

export const glazeSpan = (maxRadius + 5) * 2;

// Paint beneath the translucent petals, with the same scale for one or all infusions.
export function ground(ctx: CanvasRenderingContext2D, frame: Projection, tile: HTMLCanvasElement) {
  const radius = glazeSpan / 2;
  ctx.save();
  ctx.translate(frame.cx, frame.cy);
  ctx.scale(frame.scale, frame.scale);
  ctx.beginPath();
  ctx.arc(0, 0, radius, 0, 2 * Math.PI);
  ctx.clip();
  ctx.globalAlpha = frame.unfold;
  ctx.drawImage(tile, -radius, -radius, glazeSpan, glazeSpan);
  ctx.restore();
}
