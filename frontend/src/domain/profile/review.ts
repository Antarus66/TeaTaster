import type { projectReview } from '@/domain/tasting';

import type { ProfileData } from '@/domain/profile/contracts';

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
