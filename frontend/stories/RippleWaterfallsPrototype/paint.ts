import {
  blue,
  cream,
  lakeWash,
  water,
} from '@/design-system/wheels/designs/RipplePools/profile/pigments';
import type { Projection } from '@/design-system/profile/projection/projection';
import type { AdjacentPair } from '@/shared/models/profile';

export type Waterfall = 'stream' | 'curtain' | 'beads';

// Work in local brush coordinates: -1..1 across the spill, 0..1 down its fall.
function stream(ctx: CanvasRenderingContext2D) {
  const body = new Path2D(
    'M-1 0 Q-.48 .15 -.44 .4 Q-.32 .77 -.18 1 Q.06 1 .22 .92 Q.49 .55 .46 .35 Q.54 .12 1 0 Z',
  );
  ctx.fill(body);
  ctx.strokeStyle = cream;
  ctx.lineWidth = 0.1;
  ctx.stroke(new Path2D('M-.56 .05 Q-.22 .26 -.21 .49 T.02 .88'));
}

function curtain(ctx: CanvasRenderingContext2D) {
  const sheet = new Path2D(
    'M-.49 0 Q-.83 .15 -.85 .48 T-1 .92 Q-.84 .99 -.70 .92 Q-.50 1.03 -.31 .96 Q-.12 1.05 .04 .98 Q.28 1.06 .43 .94 Q.64 1.01 .77 .91 Q.91 .95 1 .84 Q.86 .58 .86 .39 Q.76 .11 .49 0 Z',
  );
  ctx.fill(sheet);
  ctx.save();
  ctx.clip(sheet);

  for (let lane = -3; lane <= 3; lane++) {
    const x = lane / 4;
    ctx.beginPath();
    ctx.moveTo(x * 0.46, 0);
    ctx.bezierCurveTo(x * 1.12, 0.28, x * 0.81 - 0.06, 0.63, x * 1.22, 1);
    ctx.lineWidth = lane % 2 ? 0.045 : 0.07;
    ctx.strokeStyle = lane % 2 ? blue : cream;
    ctx.stroke();
  }

  ctx.restore();
}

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

const treatments = {
  stream: { width: 7, paint: stream },
  curtain: { width: 14, paint: curtain },
  beads: { width: 9, paint: beadedFall },
};

export function drawFall(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  { from, to }: AdjacentPair,
  kind: Waterfall,
) {
  const head = frame.project(to);
  // Only height comes from the earlier infusion. Its different intensity must never pull the water sideways.
  const foot = frame.project({ x: to.x, y: from.y, z: to.z });
  const drop = foot.y - head.y;

  if (drop < 1) return;

  const treatment = treatments[kind];
  ctx.save();
  ctx.translate(head.x, head.y);
  ctx.scale(treatment.width * frame.scale, drop);
  ctx.globalAlpha = frame.lift ** 2 * 0.92;
  ctx.fillStyle = lakeWash(ctx.createLinearGradient(-1, 0, 1, 0));
  treatment.paint(ctx);
  ctx.restore();
}
