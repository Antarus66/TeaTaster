import { navigate } from '@/shared/http';
import type {
  CorrectionEnvelope,
  DetailEnvelope,
  SetStateEnvelope,
} from '@/features/review/types/controls';
import type { CorrectionBody, DetailId } from '@/features/review/types/resources';

export type ObservedDetail = DetailEnvelope | CorrectionEnvelope;

export function openDetail(id: DetailId): Promise<DetailEnvelope> {
  return navigate<DetailEnvelope>('v2_tasting_detail', { relation: 'tasting', id });
}

export function editMetadata(
  from: ObservedDetail,
  body: CorrectionBody,
): Promise<CorrectionEnvelope> {
  return navigate<CorrectionEnvelope>('v2_correct_tasting', {
    relation: 'edit-metadata',
    id: from.data.id,
    from,
    body,
  });
}

export function moveToTrash(from: ObservedDetail): Promise<SetStateEnvelope> {
  return navigate<SetStateEnvelope>('v2_set_state', {
    relation: 'move-to-trash',
    id: from.data.id,
    from,
  });
}
