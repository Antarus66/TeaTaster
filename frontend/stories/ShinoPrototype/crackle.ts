import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { maxRadius } from '@/shared/models/profile';
import { overlay, useGlaze } from '@/design-system/profile/styles/shino/glaze';
import { materials, pooled } from '@stories/ShinoPrototype/materials';

export type Finish = keyof typeof materials | 'crackle' | 'painted';

function fired(tile?: HTMLCanvasElement): ProfileSurface {
  return (ctx, frame, plane, labels, opacity, trace) => {
    if (!opacity) return;

    const points = trace ? plane.points.filter((p) => p.id === trace) : plane.points;

    if (!points.length) return;

    const lift = frame.lift;

    if (lift < 1) {
      const amount = opacity * (1 - lift);
      pooled(ctx, frame, plane, labels, amount, trace);
      overlay(ctx, frame, tile, plane.height, maxRadius + 5, amount, true);
    }

    if (lift > 0) {
      const amount = opacity * lift;
      materials.clay(ctx, frame, plane, labels, amount, trace);
      const radius = Math.max(...points.map((p) => p.radius)) + 5;
      overlay(ctx, frame, tile, plane.height, radius, amount, false);
    }
  };
}

export function useMaterial(finish: Finish) {
  const tile = useGlaze(finish === 'crackle' || finish === 'painted');

  if (finish === 'painted') return { surface: undefined, ready: !!tile };

  if (finish === 'crackle') return { surface: fired(tile), ready: !!tile };

  return { surface: materials[finish], ready: true };
}
