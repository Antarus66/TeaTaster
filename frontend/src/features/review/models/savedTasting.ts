import { reviewGroup, reviewMetadata, teaDetails } from '@/shared/models/tasting';
import type { Saved } from '@/shared/types/tasting';
import type { CorrectionResponse, DetailResponse } from '@/features/review/types/resources';

export function savedTasting(value: DetailResponse | CorrectionResponse): Saved {
  return {
    id: value.id,
    started_at: value.started_at,
    saved_at: value.saved_at,
    tracking: value.tracking,
    tea: teaDetails(value.tea),
    wheel: value.wheel,
    groups: value.groups.map(reviewGroup),
    ...reviewMetadata(value),
  };
}
