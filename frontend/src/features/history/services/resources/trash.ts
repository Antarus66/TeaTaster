import { confirmedBatches, trashEntry } from '@/features/history/models/trash';
import type {
  PurgeBodyV2,
  TrashEntryV2,
  TrashPageResponseV2,
  TrashQueryV2,
  TrashRowV2,
} from '@/features/history/types/resources';
import { api, readList, sendRequest, type ResponseObserver } from '@/shared/http';

function requestTrashPage(
  path: string,
  onResponse?: ResponseObserver,
): Promise<TrashPageResponseV2> {
  return api<TrashPageResponseV2>(path, undefined, 'GET', { version: 'v2', onResponse });
}

export function readTrashPageV2(
  { cursor }: TrashQueryV2 = {},
  onResponse?: ResponseObserver,
): Promise<TrashPageResponseV2> {
  const path = cursor === undefined ? 'trash/' : 'trash/?cursor=' + encodeURIComponent(cursor);
  return requestTrashPage(path, onResponse);
}

export async function loadTrashV2(
  current: () => boolean = () => true,
  onResponse?: ResponseObserver,
): Promise<TrashRowV2[]> {
  function read(path: string): Promise<TrashPageResponseV2> {
    return requestTrashPage(path, onResponse);
  }

  const rows = await readList<TrashRowV2>(read, 'trash/', current);
  return rows.map((row) => ({ ...row, ...trashEntry(row) }));
}

function requestPurge(body: PurgeBodyV2, onResponse?: ResponseObserver): Promise<void> {
  return sendRequest('trash/purges/', body, 'POST', { version: 'v2', onResponse });
}

export async function purgeTrashV2(
  confirmed: readonly TrashEntryV2[],
  current: () => boolean = () => true,
  onResponse?: ResponseObserver,
): Promise<void> {
  for (const body of confirmedBatches(confirmed)) {
    if (!current()) return;

    await requestPurge(body, onResponse);
  }
}
