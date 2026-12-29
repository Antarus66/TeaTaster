import type { Mark } from '@/design-system/profile/projection/projection';

// A pressed brush tip with a dark heel, a thin tail and dry bristle marks.
const stroke =
  'M-1.08 .09 Q-.93 -1.02 -.16 -.86 Q.62 -1.05 1.49 -.41 L1.12 -.35 L1.41 -.19 Q.79 -.12 .43 .48 Q-.06 1.06 -.83 .69 L-.74 .55 Q-1.12 .59 -1.08 .09Z';
let tip: Path2D | undefined;
export function brush(ctx: CanvasRenderingContext2D) {
  const dab = (tip ??= new Path2D(stroke));
  return (mark: Mark, r: number, alpha: number) => {
    const seed = mark.point.angle * 31;
    ctx.save();
    ctx.translate(mark.x, mark.y);
    ctx.rotate(-0.64 + 0.42 * Math.sin(seed));
    ctx.scale(r * 1.16, r * 1.16);
    ctx.fillStyle = mark.color;
    ctx.globalAlpha = alpha * 0.72;
    ctx.fill(dab);
    ctx.fillStyle = '#542910';
    ctx.globalAlpha = 0.78 * alpha;
    ctx.fill(dab);
    ctx.globalAlpha = 0.62 * alpha;
    ctx.fillStyle = '#421f11';
    ctx.scale(0.77, 0.74);
    ctx.fill(dab);

    for (let i = 0; i < 11; i++) {
      const x = Math.sin(27 * i + seed) * 1.44;
      const y = Math.cos(15 * i + seed) * 1.09;
      ctx.globalAlpha = alpha * (i % 3 === 0 ? 0.73 : 0.45);
      ctx.fillStyle = i % 3 === 0 ? '#ffe9bd' : '#803f1e';
      ctx.fillRect(x, y, 0.13 + 0.24 * Math.abs(x), 0.13);
    }

    ctx.restore();
  };
}
