import { useMemo } from 'react';
import type { ProfileSurface } from '@/design-system/profile/projection/paint';
import { useEnamel } from '@/design-system/wheels/designs/Shino/enamel';
import { ground } from '@/design-system/wheels/designs/Shino/profile/glaze';
import { brush } from '@/design-system/wheels/designs/Shino/profile/brush';
import { petals } from '@/design-system/wheels/designs/Shino/profile/petals';

const loosePetals = petals(true, true);
function paintedPetals(tile?: HTMLCanvasElement): ProfileSurface {
  const surface: ProfileSurface = (ctx, frame, plane, labels, opacity, trace) => {
    if (!opacity) return;

    loosePetals(ctx, frame, plane, labels, opacity, trace);
    return brush(ctx);
  };

  if (tile) surface.ground = (ctx, frame) => ground(ctx, frame, tile);

  return surface;
}
export function usePaintedPetals(enabled: boolean) {
  const tile = useEnamel(enabled)?.tile;
  const surface = useMemo(() => (enabled ? paintedPetals(tile) : undefined), [enabled, tile]);
  return { surface, ready: enabled && !!tile };
}
