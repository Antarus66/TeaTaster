import { sendRequest } from '@/shared/http';
import { confirmedBatches } from '@/features/history/models/trash';
import type { PurgeBody, TrashEntry } from '@/features/history/types/history.types';

export async function purgeConfirmed(
  request: typeof sendRequest,
  confirmed: readonly TrashEntry[],
  current: () => boolean,
): Promise<void> {
  for (const body of confirmedBatches(confirmed)) {
    if (!current()) return;

    await request('trash/empty/', body satisfies PurgeBody, 'POST');
  }
}

export function purgeTrash(
  confirmed: readonly TrashEntry[],
  current: () => boolean,
): Promise<void> {
  return purgeConfirmed(sendRequest, confirmed, current);
}
