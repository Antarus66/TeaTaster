import { api, readList, sendRequest } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';

import type {
  CreateTeaBody,
  TeaChange,
  TeaId,
  TeaPageResponse,
  TeaQuery,
  TeaRow,
  TeaTypesResponse,
  UpdateTeaBody,
} from '@/features/tea-collection/types/api';

function readTeaPage(path: string): Promise<TeaPageResponse> {
  return api<TeaPageResponse>(path);
}

function readTeaTypes(): Promise<TeaTypesResponse> {
  return api<TeaTypesResponse>('tea-types/');
}

async function loadTeas({ archived }: Pick<TeaQuery, 'archived'>, current: () => boolean) {
  const path = archived ? 'teas/?archived=' + archived : 'teas/';
  const rows = await readList<TeaRow>(readTeaPage, path, current);
  return rows.map(teaDetails);
}

export function loadCollection(current: () => boolean) {
  return Promise.all([loadTeas({}, current), readTeaTypes()]);
}

export function loadArchive(current: () => boolean) {
  return loadTeas({ archived: true }, current);
}

export async function writeTea(id: TeaId, data: TeaChange): Promise<void> {
  if (id) return sendRequest('teas/' + id + '/', data satisfies UpdateTeaBody, 'PATCH');

  if ('archive' in data) throw Error('Archiving requires an existing tea');

  return sendRequest('teas/', data satisfies CreateTeaBody, 'POST');
}
