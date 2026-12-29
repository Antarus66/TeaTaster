import type { Design, DesignId } from '@/design-system/wheels/types';
import { citrus } from '@/design-system/wheels/designs/Citrus/definition';
import { cloudyMountains } from '@/design-system/wheels/designs/CloudyMountains/definition';
import { glazedCup } from '@/design-system/wheels/designs/GlazedCup/definition';
import { inkCurrents } from '@/design-system/wheels/designs/InkCurrents/definition';
import { lotusFolio } from '@/design-system/wheels/designs/LotusFolio/definition';
import { mountainFan } from '@/design-system/wheels/designs/MountainFan/definition';
import { ripplePools } from '@/design-system/wheels/designs/RipplePools/definition';
import { shino } from '@/design-system/wheels/designs/Shino/definition';
import { teaRoom } from '@/design-system/wheels/designs/TeaRoom/definition';

export const wheelDesigns = {
  citrus: citrus,
  'cloudy-mountains': cloudyMountains,
  minimalist: glazedCup,
  brush: inkCurrents,
  lotus: lotusFolio,
  folds: mountainFan,
  ripple: ripplePools,
  shino: shino,
  classic: teaRoom,
} as const satisfies Record<DesignId, Design>;
export const designs: readonly Design[] = Object.values(wheelDesigns);
