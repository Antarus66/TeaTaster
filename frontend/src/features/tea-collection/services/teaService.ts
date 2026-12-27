import type { Tea } from '@/shared/types/tea';
import {
  applyTeaChange,
  discoverTeas,
  discoverTypes,
} from '@/features/tea-collection/services/navigation';
import type { TeaChange, UpdateTeaId } from '@/features/tea-collection/types/resources';

export function loadCollection(current: () => boolean) {
  return Promise.all([discoverTeas({}, current), discoverTypes().then(({ data }) => data)]);
}

export function loadArchive(current: () => boolean) {
  return discoverTeas({ archived: true }, current);
}

export async function writeTea(id: UpdateTeaId, data: TeaChange, reviewed?: Tea): Promise<void> {
  if (id === 0 && 'archive' in data) throw Error('Archiving requires an existing tea');

  return applyTeaChange(id, data, reviewed);
}
