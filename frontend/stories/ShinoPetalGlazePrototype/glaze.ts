import { hsl } from 'd3';
import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { brush } from '@/design-system/wheels/designs/Shino/profile/brush';
import { poolShape, tools } from '@/design-system/wheels/designs/Shino/profile/petals';
import { polar } from '@/shared/models/profile';
import type { ProfilePoint } from '@/shared/types/profile';

// Keep the published hue. The same pigment looks deeper where the glaze is thick.
function pigment(color: string, lightness: number, opacity = 1) {
  const tint = hsl(color);
  tint.s = Math.min(0.85, tint.s * 1.32 + 0.1);
  tint.l *= lightness;
  tint.opacity = opacity;
  return tint.formatRgb();
}

function coat(
  ctx: CanvasRenderingContext2D,
  pen: ReturnType<typeof tools>,
  point: ProfilePoint,
  color: string,
) {
  const pool = (size: number) => poolShape(point, size, pen.lift);
  const base = polar(point.angle, 0, point.y);
  const clear = pigment(color, 1, 0);
  const light = pigment(color, 1.06);
  const body = pigment(color, 0.78);
  const white = '#fff9e9';
  const ramp = (...colors: string[]) => pen.gradient(base, point, colors);
  const wash = ramp(clear, pigment(color, 0.92, 0.52), body, body, light);

  ctx.globalCompositeOperation = 'multiply';

  for (const size of [1.035, 1, 0.96, 0.9, 0.8]) {
    pen.path(pool(size), wash, 0.225);
  }

  ctx.globalCompositeOperation = 'source-over';
  pen.flecks(pool(0.93), 44, white, 1.1, 0.78, point.number === undefined ? 0 : pen.y);
}

export function glazedPetals(original: ProfileSurface): ProfileSurface {
  const surface: ProfileSurface = (ctx, frame, plane, labels, opacity, trace) => {
    if (!opacity) return;

    // Reduce pigment buildup where several transparent infusions overlap.
    const pen = tools(ctx, frame, opacity ** 1.65, plane.height);

    for (const point of plane.points) {
      if (trace && point.id !== trace) continue;

      const label = labels.get(point.id);

      if (label) coat(ctx, pen, point, label.color);
    }

    return brush(ctx);
  };
  surface.ground = original.ground;
  return surface;
}
