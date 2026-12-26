import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import {
  loadArchive,
  loadCollection,
  writeTea,
} from '@/features/tea-collection/services/teaService';
import type { TeaPageResponse, TeaQuery } from '@/features/tea-collection/types/api';

const request = vi.fn<typeof fetch>();
const tea = { id: 1, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const kinds = [{ id: 2, name: 'Green' }];
const current = () => true;

beforeEach(() => {
  vi.stubGlobal('fetch', request.mockReset());
});

afterEach(() => {
  vi.unstubAllGlobals();
});

test('active teas arrive as a page, kinds as an array, and missing editor values are filled', async () => {
  request
    .mockResolvedValueOnce(Response.json({ results: [tea], next: null }))
    .mockResolvedValueOnce(Response.json(kinds));
  expect(await loadCollection(current)).toEqual([[{ ...tea, producer: '', year: null }], kinds]);
  expect(request.mock.calls.map(([url]) => url)).toEqual(['/api/v1/teas/', '/api/v1/tea-types/']);
});

test('archived pages preserve the filter and encode the entire opaque cursor', async () => {
  const cursor: TeaQuery['cursor'] = 'a/+b:1';
  const archived = { ...tea, archived_at: '2026-03-04T10:00:00Z' };
  const first: TeaPageResponse = { results: [archived], next: cursor };
  request
    .mockResolvedValueOnce(Response.json(first))
    .mockResolvedValueOnce(Response.json({ results: [{ ...archived, id: 3 }], next: null }));
  const rows = await loadArchive(current);
  expect(rows.map((row) => row.id)).toEqual([1, 3]);
  expect(request.mock.calls.map(([url]) => url)).toEqual([
    '/api/v1/teas/?archived=true',
    '/api/v1/teas/?archived=true&cursor=a%2F%2Bb%3A1',
  ]);
});

test('create, edit, archive and restore send the intended JSON without a year', async () => {
  const edit = { name: 'Spring', type: 2, producer: 'Farm' };
  request
    .mockResolvedValueOnce(Response.json(tea, { status: 201 }))
    .mockResolvedValueOnce(Response.json(tea))
    .mockResolvedValueOnce(Response.json({ ...tea, archived_at: '2026-03-04T10:00:00Z' }))
    .mockResolvedValueOnce(Response.json(tea));

  await expect(writeTea(0, edit)).resolves.toBeUndefined();
  await expect(writeTea(1, edit)).resolves.toBeUndefined();
  await expect(writeTea(1, { archive: true })).resolves.toBeUndefined();
  await expect(writeTea(1, { archive: false })).resolves.toBeUndefined();

  expect(request.mock.calls.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    ['/api/v1/teas/', 'POST', '{"name":"Spring","type":2,"producer":"Farm"}'],
    ['/api/v1/teas/1/', 'PATCH', '{"name":"Spring","type":2,"producer":"Farm"}'],
    ['/api/v1/teas/1/', 'PATCH', '{"archive":true}'],
    ['/api/v1/teas/1/', 'PATCH', '{"archive":false}'],
  ]);
});

test('strict mode rejects malformed discarded writes and prevents archiving a new tea', async () => {
  const edit = { name: 'Spring', type: 2, producer: '' };
  request
    .mockResolvedValueOnce(Response.json({}, { status: 201 }))
    .mockResolvedValueOnce(Response.json({}));
  await expect(writeTea(0, edit)).rejects.toThrow('Unexpected server response');
  await expect(writeTea(1, edit)).rejects.toThrow('Unexpected server response');
  await expect(writeTea(0, { archive: true })).rejects.toThrow('existing tea');
  expect(request).toHaveBeenCalledTimes(2);
});
