import { rgb } from 'd3';
import { mix, turn } from '@/shared/models/profile';
import { deep, whiteGlaze } from '@/design-system/wheels/designs/GlazedCup/Flowing/glaze/ink';
import type { PearlPainter } from '@/design-system/wheels/designs/GlazedCup/profile/contract';
import { clamp, matches, type Mark } from '@/design-system/profile/projection/projection';

function dot(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  radius: number,
  fill: string | CanvasGradient,
) {
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, turn);
  ctx.fillStyle = fill;
  ctx.fill();
}

function pearl(ctx: CanvasRenderingContext2D, mark: Mark, radius: number, accent: string) {
  const { x, y, color } = mark;
  dot(ctx, x, y, radius + 1.25, whiteGlaze + 'de');
  dot(ctx, x, y, radius, color);
  ctx.strokeStyle = accent;
  ctx.lineWidth = 1.2;
  ctx.stroke();

  // Light comes from the same upper-left point across the plan and the tower.
  const inside = radius - 0.6;
  const left = x - inside * 0.44;
  const top = y - inside * 0.6;
  const shine = ctx.createRadialGradient(left, top, 0, left, top, 1.6 * inside);
  shine.addColorStop(0, whiteGlaze);
  shine.addColorStop(0.39, whiteGlaze + '21');
  shine.addColorStop(0.8, rgb(accent).copy({ opacity: 0.19 }).formatRgb());
  shine.addColorStop(1, whiteGlaze + 'cc');
  dot(ctx, x, y, inside, shine);
  dot(ctx, x - radius * 0.29, y - radius * 0.42, radius * 0.21, whiteGlaze);
}

export const paintPearls: PearlPainter = (ctx, frame, glaze, labels) => {
  const { width, scale, lift, unfold } = frame;
  const radius = Math.max(width < 560 ? 3.8 : 5.1, Math.min(8, scale * mix(5.1, 5.8, lift)));
  const selected: Mark[] = [];
  const context: Mark[] = [];
  const accents = new Map<string, string>();

  for (const point of lift === 0 ? glaze.visible : glaze.points) {
    const label = labels.get(point.id);
    const color = glaze.colors.get(point.id);

    if (!label || !color) throw Error('Missing published aroma label or color');

    const mark = { ...frame.mark(point), point, name: label.name, color };

    if (matches(glaze.selection, point)) selected.push(mark);
    else context.push(mark);

    if (!accents.has(color)) accents.set(color, deep(color));
  }

  // Subdued context goes behind focused observations, including ties. No
  // highlights, outlines or trails enter the hit-test list.
  function layer(marks: Mark[], opacity: number, focus: boolean) {
    ctx.globalAlpha = opacity * clamp(unfold * 3);
    const size = radius * (focus ? 1.42 : 1);

    for (const mark of marks) {
      pearl(ctx, mark, size, accents.get(mark.color) ?? deep(mark.color));
    }
  }

  ctx.save();
  layer(context, 0.15 * lift, false);
  layer(selected, 1, 'id' in glaze.selection);
  ctx.restore();
  return context.concat(selected);
};
