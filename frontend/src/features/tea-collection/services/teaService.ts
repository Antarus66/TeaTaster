import { api, readList, sendRequest } from '@/shared/http';
import type { Kind, Tea } from '@/shared/types/tea';

export type TeaChange =
  { archive: boolean } | { name: string; type: number; producer: FormDataEntryValue | null };

export function loadCollection(current: () => boolean) {
  return Promise.all([readList<Tea>(api, 'teas/', current), api<Kind[]>('tea-types/')]);
}

export function loadArchive(current: () => boolean) {
  return readList<Tea>(api, 'teas/?archived=true', current);
}

export function writeTea(id: number, data: TeaChange) {
  return sendRequest(id ? 'teas/' + id + '/' : 'teas/', data, id ? 'PATCH' : 'POST');
}
