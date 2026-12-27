import { api, observedTag, sendRequest, strongETag, usingControls } from '@/shared/http';
import type { Saved } from '@/shared/types/tasting';
import { savedTasting } from '@/features/review/models/savedTasting';
import {
  editMetadata,
  moveToTrash,
  openDetail,
  type ObservedDetail,
} from '@/features/review/services/controls';
import type {
  CorrectionBody,
  CorrectionId,
  CorrectionResponse,
  DetailId,
  DetailResponse,
  TrashId,
} from '@/features/review/types/api';

export function readTasting(id: DetailId): Promise<DetailResponse> {
  return api<DetailResponse>('tastings/' + id + '/');
}

export function correctTasting(
  id: CorrectionId,
  body: CorrectionBody,
): Promise<CorrectionResponse> {
  // A group from the editor can still carry the original observations.
  const metadata: CorrectionBody = {
    notes: body.notes,
    rating: body.rating,
    groups: body.groups?.map(({ number, temperature, weight, volume, seconds }) => ({
      number,
      temperature,
      weight,
      volume,
      seconds,
    })),
  };

  return api<CorrectionResponse>('tastings/' + id + '/', metadata, 'PATCH');
}

export function trashTasting(id: TrashId): Promise<void> {
  return sendRequest('tastings/' + id + '/trash/', undefined, 'POST');
}

export type Review = {
  result: Saved;
  correct: (body: CorrectionBody) => Promise<Review>;
  trash: () => Promise<void>;
};

function legacyReview(id: DetailId, value: DetailResponse): Review {
  return {
    result: savedTasting(value),
    correct: async (body) => legacyReview(id, await correctTasting(id, body)),
    trash: () => trashTasting(id),
  };
}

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
  if (usingControls()) return observedReview(await openDetail(id));

  return legacyReview(id, await readTasting(id));
}
