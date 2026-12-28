import type { Mark, Projection } from '@/design-system/profile/projection/projection';
import { edge } from '@/design-system/profile/styles/surfaces';
import { tokens } from '@/design-system/tokens';
import { mix } from '@/shared/models/profile';
import type { Selection } from '@/shared/types/profile';

type Canvas = CanvasRenderingContext2D;

function pigments(ctx: Canvas, frame: Projection, mark: Mark, focused: boolean) {
  const { point, color } = mark;
  const { lift, scale } = frame;
  const center = frame.project({ x: 0, y: point.y, z: 0 });
  const length = Math.hypot(mark.x - center.x, mark.y - center.y);
  // Keep the tip tinted when the ribbon turns almost edge-on.
  const radius = lift ? Math.max(length, 0.36 * point.radius * scale) : point.radius * scale;
  const weight = focused ? 58 : mix(76, 62, lift);
  const shade = `color-mix(in srgb, ${color} ${weight}%, ${tokens.color.muted})`;
  const mid = focused ? 0.7 : mix(0.38, 0.68, lift);

  function fade(pigment: string, start: number) {
    const { x, y } = center;
    const gradient = ctx.createRadialGradient(x, y, start * radius, x, y, radius);
    // Keep the same RGB channels through the fade to avoid a gray band.
    gradient.addColorStop(0, `rgb(from ${pigment} r g b / ${lift * 0.23})`);
    gradient.addColorStop(0.44, `rgb(from ${pigment} r g b / ${mid})`);
    gradient.addColorStop(1, pigment);
    return gradient;
  }

  return { color, shade, fade };
}

function ribbon(ctx: Canvas, frame: Projection, mark: Mark, focused: boolean) {
  const { color, shade, fade } = pigments(ctx, frame, mark, focused);
  const light = tokens.color.panel;

  function sweep(side: number, start: number, end: number) {
    const segments = 42;

    for (let i = 0; i <= segments; i++) {
      const t = mix(start, end, i / segments);
      const p = frame.project(edge('brush', mark.point, t, side));
      ctx.lineTo(p.x, p.y);
    }
  }

  function thread(side: number, width: number, pigment: string, start = 0, end = 1) {
    ctx.beginPath();
    sweep(side, start, end);
    ctx.lineWidth = Math.max(0.55, width * frame.scale);
    ctx.strokeStyle = fade(pigment, start);
    ctx.stroke();
  }

  function wash(left: number, right: number, start: number) {
    ctx.beginPath();
    sweep(left, start, 1);
    sweep(right, 1, start);
    ctx.closePath();
    ctx.fillStyle = fade(color, start);
    ctx.fill();
  }

  // Paint back from the highlights to the broad translucent base.
  thread(-0.49, 1.1, light, 0.02, 0.94);
  thread(0.36, 0.7, light, 0.28);
  thread(1.09, 0.9, shade, 0.08, 0.94);
  thread(1.24, 0.65, color, 0.16, 0.87);
  thread(-0.95, 0.95, shade);
  thread(0.78, 0.65, shade, 0, 0.86);
  wash(0.6, 0.92, 0.1);
  wash(-0.93, 0.93, 0.06);
}

export function paintWatercolor(
  ctx: Canvas,
  frame: Projection,
  marks: readonly Mark[],
  selection: Selection,
  reveal: number,
): void {
  if (!reveal || !marks.length) return;

  const seen = new Set<string>();
  const focused = 'id' in selection;
  const group = 'number' in selection ? selection.number : undefined;
  const opacity = focused ? 1 : mix(0.81, 0.96, frame.lift);
  ctx.save();
  ctx.globalCompositeOperation = 'destination-over';
  ctx.lineCap = 'round';

  for (const mark of marks) {
    const { point } = mark;

    if (focused && point.id !== selection.id) continue;

    // Coincident occurrences share one wash until their infusion layers rise.
    const key = point.id + '/' + point.level;
    const separation = seen.has(key) ? Math.min(1, frame.lift / 0.2) : 1;
    const emphasis = group && group !== point.number ? 0.15 * frame.lift : 1;

    if (!separation || !emphasis) continue;

    seen.add(key);
    ctx.globalAlpha = opacity * reveal * separation * emphasis;
    ribbon(ctx, frame, mark, focused);
  }

  ctx.restore();
}
