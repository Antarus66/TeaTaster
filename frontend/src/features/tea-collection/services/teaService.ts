import { api, readList, sendRequest, usingControls } from '@/shared/http';
import { teaDetails } from '@/shared/models/tasting';
import type { Tea } from '@/shared/types/tea';
import {
  applyTeaChange,
  discoverTeas,
  discoverTypes,
} from '@/features/tea-collection/services/navigation';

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
  if (usingControls()) return discoverTeas({ archived }, current);

  const path = archived ? 'teas/?archived=' + archived : 'teas/';
  const rows = await readList<TeaRow>(readTeaPage, path, current);
  return rows.map(teaDetails);
}

export function loadCollection(current: () => boolean) {
  return Promise.all([
    loadTeas({}, current),
    usingControls() ? discoverTypes().then(({ data }) => data) : readTeaTypes(),
  ]);
}

export function loadArchive(current: () => boolean) {
  return loadTeas({ archived: true }, current);
}

export async function writeTea(id: TeaId, data: TeaChange, reviewed?: Tea): Promise<void> {
  if (usingControls()) return applyTeaChange(id, data, reviewed);

  if (id) return sendRequest('teas/' + id + '/', data satisfies UpdateTeaBody, 'PATCH');

  if ('archive' in data) throw Error('Archiving requires an existing tea');

  return sendRequest('teas/', data satisfies CreateTeaBody, 'POST');
}
