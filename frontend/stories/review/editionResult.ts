import type { Display } from '@/shared/types/tasting';
import type { Wheel } from '@/shared/types/wheel';
import { glazedCup } from '@stories/profile/glazedCup';
import { spring } from '@stories/review/springMist';

// The anonymous review identifies the drawing using the revision alone.
export function sharedEdition({ root, revision }: Wheel): Display {
  const { name, type_name, producer, year } = spring.tea;
  return {
    tea: { name, type_name, producer, year },
    started_at: spring.started_at,
    tracking: true,
    rating: spring.rating,
    groups: glazedCup.groups,
    wheel: { root, revision },
  };
}
