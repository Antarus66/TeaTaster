import { api, readList, strongETag, type ResponseObserver } from '@/shared/http';
import type {
  CreatedTeaResponse,
  CreateTeaBody,
  TeaId,
  TeaPageResponse,
  TeaQuery,
  TeaResponse,
  TeaRow,
  TeaTypesResponse,
  TeaValidator,
  UpdatedTeaResponse,
  UpdateTeaBody,
  UpdateTeaId,
} from '@/features/tea-collection/types/resources';

function checkedId(id: number) {
  if (!Number.isSafeInteger(id) || id < 1) throw Error('Invalid tea or type ID');

  return id;
}

function checkYear(year: CreateTeaBody['year'] | UpdateTeaBody['year']) {
  if (year === undefined || year === null) return;

  if (!Number.isInteger(year) || year < 1 || year > 9999) throw Error('Invalid tea year');
}

function pagePath({ archived, cursor }: TeaQuery) {
  const query = new URLSearchParams();

  if (archived !== undefined) {
    if (typeof archived !== 'boolean') throw Error('Invalid archive filter');

    query.set('archived', String(archived));
  }

  if (cursor !== undefined) {
    if (typeof cursor !== 'string' || !cursor) throw Error('Invalid continuation');

    query.set('cursor', cursor);
  }

  return query.size ? 'teas/?' + query.toString() : 'teas/';
}

export function readTeaTypesV2(onResponse?: ResponseObserver): Promise<TeaTypesResponse> {
  return api<TeaTypesResponse>('tea-types/', undefined, 'GET', { version: 'v2', onResponse });
}

function requestPage(path: string, onResponse?: ResponseObserver): Promise<TeaPageResponse> {
  return api<TeaPageResponse>(path, undefined, 'GET', { version: 'v2', onResponse });
}

export async function readTeaPageV2(
  query: TeaQuery = {},
  onResponse?: ResponseObserver,
): Promise<TeaPageResponse> {
  return requestPage(pagePath(query), onResponse);
}

export async function loadTeasV2(
  query: Pick<TeaQuery, 'archived'>,
  current: () => boolean,
): Promise<TeaRow[]> {
  return readList<TeaRow>(requestPage, pagePath(query), current);
}

export async function readTeaV2(id: TeaId, onResponse?: ResponseObserver): Promise<TeaResponse> {
  const tea = await api<TeaResponse>('teas/' + checkedId(id) + '/', undefined, 'GET', {
    version: 'v2',
    onResponse,
  });

  if (tea.id !== id) throw Error('Unexpected tea');

  return tea;
}

export async function createTeaV2(
  body: CreateTeaBody,
  onResponse?: ResponseObserver,
): Promise<CreatedTeaResponse> {
  checkedId(body.type);
  checkYear(body.year);
  const tea = await api<CreatedTeaResponse>('teas/', body, 'POST', { version: 'v2', onResponse });
  checkedId(tea.id);
  return tea;
}

export async function updateTeaV2(
  id: UpdateTeaId,
  body: UpdateTeaBody,
  ifMatch: TeaValidator,
  onResponse?: ResponseObserver,
): Promise<UpdatedTeaResponse> {
  if (Object.values(body).every((value) => value === undefined)) throw Error('Missing tea change');

  if (body.type !== undefined) checkedId(body.type);

  checkYear(body.year);

  if (body.archive !== undefined && typeof body.archive !== 'boolean') {
    throw Error('Invalid archive change');
  }

  const tea = await api<UpdatedTeaResponse>('teas/' + checkedId(id) + '/', body, 'PATCH', {
    version: 'v2',
    ifMatch: strongETag(ifMatch),
    onResponse,
  });

  if (tea.id !== id) throw Error('Unexpected tea');

  return tea;
}
