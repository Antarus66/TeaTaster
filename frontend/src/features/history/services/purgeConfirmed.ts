import { sendRequest } from '@/shared/http';
import type { PurgeBody } from '@/features/history/types/history.types';

// Confirmed deletion batches have an independent server limit.
const limit = 100;

export async function purgeConfirmed(
  request: typeof sendRequest,
  confirmed: readonly number[],
  current: () => boolean,
): Promise<void> {
  const snapshot = [...confirmed];

  for (let i = 0; i < snapshot.length; i += limit) {
    if (!current()) return;

    await request('trash/empty/', { ids: snapshot.slice(i, i + limit) } satisfies PurgeBody);
  }
}

export function purgeTrash(confirmed: readonly number[], current: () => boolean): Promise<void> {
  return purgeConfirmed(sendRequest, confirmed, current);
}
