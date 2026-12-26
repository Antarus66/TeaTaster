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
