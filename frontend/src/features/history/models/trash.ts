import type { TrashEntry } from '@/features/history/types/history.types';

const version = /^[0-9a-f]{8}-(?:[0-9a-f]{4}-){3}[0-9a-f]{12}$/i;

// Keep destructive decisions safe even when response validation is disabled.
export function trashEntry({ id, entry_version }: TrashEntry): TrashEntry {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid trash ID');

  if (typeof entry_version !== 'string' || !version.test(entry_version)) {
    throw Error('Missing trash version');
  }

  return { id, entry_version };
}

// The server bounds confirmed deletion independently of list page size.
const purgeLimit = 100;

export function* confirmedBatches(confirmed: readonly TrashEntry[]) {
  // Check and copy every pair before the first write, including later batches.
  const snapshot = confirmed.map(trashEntry);

  if (new Set(snapshot.map(({ id }) => id)).size !== snapshot.length) {
    throw Error('Duplicate trash ID');
  }

  for (let i = 0; i < snapshot.length; i += purgeLimit) {
    const batch = snapshot.slice(i, i + purgeLimit);
    yield {
      ids: batch.map(({ id }) => id),
      entry_versions: Object.fromEntries(batch.map(({ id, entry_version }) => [id, entry_version])),
    };
  }
}
