import { sendRequest } from '@/shared/http';
import { trashEntry } from '@/features/history/models/trash';
import type { PurgeBody, TrashEntry } from '@/features/history/types/history.types';

// Confirmed deletion batches have an independent server limit.
const limit = 100;

export async function purgeConfirmed(
  request: typeof sendRequest,
  confirmed: readonly TrashEntry[],
  current: () => boolean,
): Promise<void> {
  // Check and copy every pair before the first write, including later batches.
  const snapshot = confirmed.map(trashEntry);

  if (new Set(snapshot.map(({ id }) => id)).size !== snapshot.length) {
    throw Error('Duplicate trash ID');
  }

  for (let i = 0; i < snapshot.length; i += limit) {
    if (!current()) return;

    const batch = snapshot.slice(i, i + limit);
    const body: PurgeBody = {
      ids: batch.map(({ id }) => id),
      entry_versions: Object.fromEntries(batch.map(({ id, entry_version }) => [id, entry_version])),
    };
    await request('trash/empty/', body, 'POST');
  }
}

export function purgeTrash(
  confirmed: readonly TrashEntry[],
  current: () => boolean,
): Promise<void> {
  return purgeConfirmed(sendRequest, confirmed, current);
}
