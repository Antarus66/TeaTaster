import { reviewGroup, reviewMetadata } from '@/shared/models/tasting';
import type { Display } from '@/shared/types/tasting';
import type { PublicResponse } from '@/features/sharing/types/api';

export function publicDisplay(value: PublicResponse): Display {
  // Never spread a server object into the public view. Extra keys can pass schema validation.
  const { tea, wheel } = value;
  return {
    started_at: value.started_at,
    tracking: value.tracking,
    tea: {
      name: tea.name,
      type_name: tea.type_name,
      producer: tea.producer ?? '',
      year: tea.year ?? null,
    },
    wheel: { revision: wheel?.revision, root: wheel?.root },
    groups: value.groups.map(reviewGroup),
    ...reviewMetadata(value),
  };
}
