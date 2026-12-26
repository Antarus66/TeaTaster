import type { projectReview } from '@/shared/models/tasting';

import type { ProfileData } from '@/shared/types/profile';

// Keep every saved row. Filtering the wheel must never shorten a trace.
export function reviewProfile(
  model: ReturnType<typeof projectReview>,
  tracking: boolean,
): ProfileData {
  return {
    tree: model.tree,
    tracking,
    groups: model.groups.map(({ number, picks, intensities, fields }) => ({
      number: number || undefined,
      picks,
      intensities,
      fields,
    })),
  };
}
