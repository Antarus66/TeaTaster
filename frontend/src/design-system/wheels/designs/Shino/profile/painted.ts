import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { maxRadius } from '@/shared/models/profile';
import { overlay, useGlaze } from '@/design-system/wheels/designs/Shino/profile/glaze';
import { useMemo } from 'react';
import { brush } from '@/design-system/wheels/designs/Shino/profile/brush';
import { petals, poolShape } from '@/design-system/wheels/designs/Shino/profile/petals';

const loosePetals = petals(true, true);
function paintedPetals(tile?: HTMLCanvasElement): ProfileSurface {
  return (ctx, frame, plane, labels, opacity, trace) => {
    if (!opacity) return;

    const points = trace ? plane.points.filter((p) => p.id === trace) : plane.points;

    if (!points.length) return;

    const lift = frame.lift;

    loosePetals(ctx, frame, plane, labels, opacity, trace);

    if (lift < 1) {
      overlay(ctx, frame, tile, plane.height, maxRadius + 5, opacity * (1 - lift), true);
    }

    if (lift && tile) {
      ctx.save();
      ctx.beginPath();

      if (!trace && plane.outline.length) {
        const rim = plane.outline.map(frame.project);
        ctx.moveTo(rim[0].x, rim[0].y);

        for (const v of rim) ctx.lineTo(v.x, v.y);

        ctx.closePath();
      }

      for (const p of points) {
        const face = poolShape(p, 1.03, lift).map(frame.project);
        ctx.moveTo(face[0].x, face[0].y);

        for (const v of face) ctx.lineTo(v.x, v.y);

        ctx.closePath();
      }

      ctx.clip();
      overlay(ctx, frame, tile, plane.height, maxRadius + 5, opacity * lift, false);
      ctx.restore();
    }

    return brush(ctx);
  };
}
export function usePaintedPetals(enabled: boolean) {
  const tile = useGlaze(enabled);
  const surface = useMemo(() => (enabled ? paintedPetals(tile) : undefined), [enabled, tile]);
  return { surface, ready: enabled && !!tile };
}
