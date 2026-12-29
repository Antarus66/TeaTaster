import type { Glaze } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { paintWell, well } from '@/design-system/wheels/designs/GlazedCup/profile/pearl';
import { stripPoint } from '@/design-system/wheels/designs/GlazedCup/profile/ribbons/strip';
import { clamp, type Projection } from '@/design-system/profile/projection/projection';
import { silk } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';

export function surfaceOpacity(frame: Projection) {
  return clamp(frame.lift * 3);
}

// Gallery tiles project the same strip boundaries without loading WebGL.
function previewBands(ctx: CanvasRenderingContext2D, frame: Projection, glaze: Glaze) {
  ctx.save();
  ctx.globalAlpha = frame.lift * 0.88;

  for (const pair of glaze.pairs) {
    ctx.beginPath();

    for (let i = 0; i <= 25; i++) {
      const u = i > 12 ? 1 : 0;
      const v = (u ? 25 - i : i) / 12;
      const p = frame.project(stripPoint(pair, u, v));
      ctx.lineTo(p.x, p.y);
    }

    ctx.closePath();
    ctx.fillStyle = glaze.colors.get(pair.from.id) ?? silk;
    ctx.fill();
    ctx.lineWidth = frame.scale * 1.7;
    ctx.strokeStyle = silk;
    ctx.stroke();
  }

  ctx.restore();
}

export function paintBase(
  ctx: CanvasRenderingContext2D,
  frame: Projection,
  glaze: Glaze,
  preview: boolean,
) {
  const reveal = clamp((frame.unfold - 0.62) / 0.38);
  const opacity = reveal * (preview ? 1 : 1 - surfaceOpacity(frame));

  if (opacity) paintWell(ctx, frame, well(glaze, preview ? 160 : 704), opacity);

  if (preview && frame.lift) previewBands(ctx, frame, glaze);
}
