import {
  cream,
  lakeWash,
  water,
} from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import type { Projection } from '@/design-system/profile/projection/projection';
import type { AdjacentPair } from '@/shared/models/profile';

// Local brush coordinates span the spill horizontally and one infusion height vertically.
function beadedFall(ctx: CanvasRenderingContext2D) {
  ctx.fill(
    new Path2D('M-.74 0 Q-.32 .10 -.25 .28 Q-.16 .42 .05 .40 Q.30 .38 .30 .24 Q.33 .09 .74 0 Z'),
  );

  for (const [top, length, width] of [
    [0.45, 0.19, 0.33],
    [0.69, 0.14, 0.26],
    [0.89, 0.1, 0.18],
  ]) {
    ctx.beginPath();
    ctx.moveTo(0, top);
    ctx.bezierCurveTo(
      width * 0.2,
      top + length * 0.32,
      width,
      top + length * 0.58,
      width,
      top + length * 0.72,
    );
    ctx.bezierCurveTo(
      width,
      top + length * 1.1,
      -width,
      top + length * 1.1,
      -width,
      top + length * 0.72,
    );
    ctx.bezierCurveTo(-width, top + length * 0.54, -width * 0.2, top + length * 0.32, 0, top);
    ctx.fill();
    ctx.fillStyle = cream;
    ctx.beginPath();
    ctx.ellipse(-width * 0.32, top + length * 0.66, width * 0.16, length * 0.12, 0, 0, 2 * Math.PI);
    ctx.fill();
    ctx.fillStyle = water[2];
  }
}

export function drawBeadedFall(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  { from, to }: AdjacentPair,
) {
  const head = frame.project(to);
  // Only height comes from the earlier infusion. Its different intensity must never pull the water sideways.
  const foot = frame.project({ x: to.x, y: from.y, z: to.z });
  const drop = foot.y - head.y;

  if (drop < 1) return;

  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.scale(9 * frame.scale, drop);
  ctx.globalAlpha = frame.lift ** 2 * 0.92;
  ctx.fillStyle = lakeWash(ctx.createLinearGradient(-1, 0, 1, 0));
  beadedFall(ctx);
  ctx.restore();
}
