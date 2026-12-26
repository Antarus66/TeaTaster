import { api, sendRequest } from '@/shared/http';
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
