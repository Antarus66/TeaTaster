import { observedTag, strongETag } from '@/shared/http';
import type { Saved } from '@/shared/types/tasting';
import { savedTasting } from '@/features/review/models/savedTasting';
import {
  editMetadata,
  moveToTrash,
  openDetail,
  type ObservedDetail,
} from '@/features/review/services/controls';
import type { CorrectionBody, DetailId } from '@/features/review/types/resources';

export type Review = {
  result: Saved;
  correct: (body: CorrectionBody) => Promise<Review>;
  trash: () => Promise<void>;
};

// Keep the proof and both controls attached to the representation actually displayed.
function observedReview(from: ObservedDetail): Review {
  strongETag(observedTag(from));
  return {
    result: savedTasting(from.data),
    correct: async (body) => observedReview(await editMetadata(from, body)),
    trash: async () => {
      const state = await moveToTrash(from);
      strongETag(observedTag(state));

      if (state.data.state !== 'trashed') throw Error('Unexpected tasting state');
    },
  };
}

export async function readReview(id: DetailId): Promise<Review> {
  return observedReview(await openDetail(id));
}
