import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { navigate, resetDiscovery } from '@/shared/http';
import {
  headers,
  kinds,
  page,
  result,
  session,
} from '@/features/tea-collection/fixtures/navigation';
import {
  loadArchive,
  loadCollection,
  writeTea,
} from '@/features/tea-collection/services/teaService';
import type { TeaQuery } from '@/features/tea-collection/types/resources';

const request = vi.fn<typeof fetch>();
const tea = { id: 1, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const archived = { ...tea, archived_at: '2026-03-04T10:00:00Z' };
const current = () => true;

beforeEach(async () => {
  vi.stubGlobal('fetch', request.mockReset().mockResolvedValueOnce(session()));
  await navigate('v2_session');
  request.mockClear();
});

afterEach(() => {
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('active teas arrive as a page, kinds as an array, and missing editor values are filled', async () => {
  request.mockResolvedValueOnce(page(tea, '"active"')).mockResolvedValueOnce(kinds());
  expect(await loadCollection(current)).toEqual([
    [{ ...tea, producer: '', year: null }],
    [{ id: 2, name: 'Green' }],
  ]);
  expect(request.mock.calls.map(([url]) => url)).toEqual(['/api/v2/teas/', '/api/v2/tea-types/']);
});

test('archived pages preserve the filter and encode the entire opaque cursor', async () => {
  const cursor: TeaQuery['cursor'] = 'a/+b:1';
  request
    .mockResolvedValueOnce(page(archived, '"first"', cursor))
    .mockResolvedValueOnce(page({ ...archived, id: 3 }, '"last"'));
  const rows = await loadArchive(current);
  expect(rows.map((row) => row.id)).toEqual([1, 3]);
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    '/api/v2/teas/?archived=true',
    '/api/v2/teas/?archived=true&cursor=a%2F%2Bb%3A1',
  ]);
});

test('create, edit, archive and restore send the intended JSON without a year', async () => {
  const edit = { name: 'Spring', type: 2, producer: 'Farm' };
  request
    .mockResolvedValueOnce(result(tea, 201))
    .mockResolvedValueOnce(page(tea, '"created"'))
    .mockResolvedValueOnce(kinds())
    .mockResolvedValueOnce(result(tea))
    .mockResolvedValueOnce(page(tea, '"edited"'))
    .mockResolvedValueOnce(kinds())
    .mockResolvedValueOnce(result(archived))
    .mockResolvedValueOnce(page(archived, '"archived"'))
    .mockResolvedValueOnce(result(tea));

  await expect(writeTea(0, edit)).resolves.toBeUndefined();
  const [[created]] = await loadCollection(current);
  await expect(writeTea(1, edit, created)).resolves.toBeUndefined();
  const [[edited]] = await loadCollection(current);
  await expect(writeTea(1, { archive: true }, edited)).resolves.toBeUndefined();
  const [archivedTea] = await loadArchive(current);
  await expect(writeTea(1, { archive: false }, archivedTea)).resolves.toBeUndefined();

  const writes = request.mock.calls.filter(([, init]) => init?.method !== 'GET');
  expect(writes.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    ['/api/v2/teas/', 'POST', '{"name":"Spring","type":2,"producer":"Farm"}'],
    ['/api/v2/teas/1/', 'PATCH', '{"name":"Spring","type":2,"producer":"Farm"}'],
    ['/api/v2/teas/1/', 'PATCH', '{"archive":true}'],
    ['/api/v2/teas/1/', 'PATCH', '{"archive":false}'],
  ]);
});

test('strict mode rejects malformed discarded writes and prevents archiving a new tea', async () => {
  const edit = { name: 'Spring', type: 2, producer: '' };
  request
    .mockResolvedValueOnce(Response.json({}, { status: 201, headers }))
    .mockResolvedValueOnce(page(tea, '"active"'))
    .mockResolvedValueOnce(kinds())
    .mockResolvedValueOnce(Response.json({}, { headers }));
  await expect(writeTea(0, edit)).rejects.toThrow('Unexpected server response');
  const [[reviewed]] = await loadCollection(current);
  await expect(writeTea(1, edit, reviewed)).rejects.toThrow('Unexpected server response');
  await expect(writeTea(0, { archive: true })).rejects.toThrow('existing tea');
  expect(request).toHaveBeenCalledTimes(4);
});
