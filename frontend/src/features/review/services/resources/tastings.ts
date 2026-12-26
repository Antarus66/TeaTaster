import type { ResponseObserver } from '@/shared/http';
import { getDetail, patchDetail } from '@/features/review/services/resources/requests';
import type {
  CorrectionBody,
  CorrectionId,
  CorrectionResponse,
  CorrectionTag,
  DetailId,
  DetailResponse,
} from '@/features/review/types/resources';

const measurements = ['seconds', 'temperature', 'weight', 'volume'];

// A typed editor value can still carry extra properties from a saved observation.
function requireMetadata({ groups, notes, rating, ...extra }: CorrectionBody) {
  if (
    Object.keys(extra).length ||
    (groups === undefined && notes === undefined && rating === undefined)
  ) {
    throw Error('Expected tasting metadata only');
  }

  if (notes !== undefined && typeof notes !== 'string') throw Error('Expected tasting notes');

  if (
    rating !== undefined &&
    rating !== null &&
    (!Number.isInteger(rating) || rating < 1 || rating > 5)
  ) {
    throw Error('Expected a rating from 1 to 5');
  }

  if (groups !== undefined) requireMeasurements(groups);
}

function requireMeasurements(groups: NonNullable<CorrectionBody['groups']>) {
  if (!Array.isArray(groups) || !groups.length) throw Error('Expected measurements');

  const seen = new Set<number>();

  for (const { number, ...changes } of groups) {
    // An unnumbered tasting stores the single group without a number.
    if (number !== undefined && (!Number.isInteger(number) || number < 1 || number > 20)) {
      throw Error('Invalid group number');
    }

    if (seen.has(number ?? 0)) throw Error('Duplicate group');

    seen.add(number ?? 0);

    if (!Object.values(changes).some((value) => value !== undefined)) {
      throw Error('Expected measurements');
    }

    for (const [field, value] of Object.entries(changes)) {
      if (
        !measurements.includes(field) ||
        (value != null && (!Number.isFinite(value) || value <= 0))
      ) {
        throw Error('Expected positive measurements or null');
      }
    }
  }
}

export async function readTasting(
  id: DetailId,
  onResponse?: ResponseObserver,
): Promise<DetailResponse> {
  const result = await getDetail(id, onResponse);

  if (result.id !== id) throw Error('Unexpected tasting');

  return result;
}

export async function correctTasting(
  id: CorrectionId,
  body: CorrectionBody,
  ifMatch: CorrectionTag,
  onResponse?: ResponseObserver,
): Promise<CorrectionResponse> {
  requireMetadata(body);
  const result = await patchDetail(id, body, ifMatch, onResponse);

  if (result.id !== id) throw Error('Unexpected tasting');

  return result;
}
