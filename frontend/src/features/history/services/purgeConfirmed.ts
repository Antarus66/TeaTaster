import { sendRequest, usingControls } from '@/shared/http';
import { confirmedBatches, trashEntry } from '@/features/history/models/trash';
import { purgeBatch } from '@/features/history/services/controls';
import type { TrashDocument } from '@/features/history/types/controls';
import type { PurgeBody, TrashEntry, TrashItem } from '@/features/history/types/history.types';

export function confirmPurge(items: readonly TrashItem[]) {
  // Retain the observed target while freezing only the reviewed IDs and versions.
  const entries = items.map((item) => Object.freeze(trashEntry(item)));
  return { entries: Object.freeze(entries), from: items[0]?.from };
}

async function submitBatches(
  confirmed: readonly TrashEntry[],
  current: () => boolean,
  write: (body: PurgeBody) => Promise<void>,
) {
  for (const body of confirmedBatches(confirmed)) {
    if (!current()) return;

    await write(body);
  }
}

export function purgeConfirmed(
  request: typeof sendRequest,
  confirmed: readonly TrashEntry[],
  current: () => boolean,
): Promise<void> {
  return submitBatches(confirmed, current, (body): Promise<void> =>
    request('trash/empty/', body, 'POST'),
  );
}

export async function purgeTrash(
  confirmed: readonly TrashEntry[],
  current: () => boolean,
  from?: TrashDocument,
): Promise<void> {
  if (usingControls()) {
    if (!from) throw Error('Missing purge control');

    return submitBatches(confirmed, current, (body) => purgeBatch(from, body));
  }

  return purgeConfirmed(sendRequest, confirmed, current);
}
