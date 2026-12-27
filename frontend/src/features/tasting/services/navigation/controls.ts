import { navigate, traverse } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { PinnedWheelV2Id } from '@/features/tasting/types/api';
import type {
  CurrentWheelEnvelope,
  PinnedWheelEnvelope,
  ReceiptEnvelope,
  SaveBody,
  SessionEnvelope,
  TeaPageEnvelope,
  TeaTypesEnvelope,
} from '@/features/tasting/types/resources';

export function currentWheel(): Promise<CurrentWheelEnvelope> {
  return navigate<CurrentWheelEnvelope>('v2_current_wheel', { relation: 'current-wheel' });
}

export function pinnedWheel(id: PinnedWheelV2Id): Promise<PinnedWheelEnvelope> {
  return navigate<PinnedWheelEnvelope>('v2_pinned_wheel', { relation: 'wheel', id });
}

function readPage(from?: TeaPageEnvelope): Promise<TeaPageEnvelope> {
  return navigate<TeaPageEnvelope>(
    'v2_teas',
    from ? { relation: 'next', from } : { relation: 'teas' },
  );
}

function readTypes(): Promise<TeaTypesEnvelope> {
  return navigate<TeaTypesEnvelope>('v2_tea_types', { relation: 'tea-types' });
}

export async function discoverOptions(current: () => boolean) {
  const [entries, types] = await Promise.all([
    traverse<TeaPageEnvelope>(readPage, current),
    readTypes(),
  ]);
  const teas = entries.map(({ row }) => {
    if (row.archived_at !== null) throw Error('Archived tea in selection');

    return teaDetails(row);
  });

  return { teas, types: types.data };
}

export function discoverOwner(): Promise<SessionEnvelope> {
  return navigate<SessionEnvelope>('v2_session');
}

export function saveFrom(from: SessionEnvelope, body: SaveBody): Promise<ReceiptEnvelope> {
  return navigate<ReceiptEnvelope>('v2_save_tasting', { relation: 'save-tasting', from, body });
}
