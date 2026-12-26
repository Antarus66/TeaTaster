import { api, sendRequest } from '@/shared/http';
import type { parameters } from '@/shared/models/tasting';
import type { Saved } from '@/shared/types/tasting';

export function readTasting(id: number) {
  return api<Saved>('tastings/' + id + '/');
}

export function correctTasting(id: number, body: ReturnType<typeof parameters>) {
  return api<Saved>('tastings/' + id + '/', body, 'PATCH');
}

export function trashTasting(id: number) {
  return sendRequest('tastings/' + id + '/trash/', {});
}
