import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { navigate, resetDiscovery } from '@/shared/http';
import {
  loadArchive,
  loadCollection,
  writeTea,
} from '@/features/tea-collection/services/teaService';

const media = 'application/vnd.tea-taster+json';
const owner = '23acdd77-5a8d-4c28-92cb-1256585286b9';
const transport = vi.fn<typeof fetch>();
const href = (path: string) => ({ href: '/api/v2/' + path });

function post(path: string, input: string) {
  return {
    ...href(path),
    input,
    type: 'application/json',
    method: 'POST',
    requires: ['csrf'],
    values: {},
  };
}

function session(id = owner) {
  return Response.json(
    {
      data: { user: { id, name: 'Owner', role: 'member', image: null }, csrf: 'proof' },
      _links: {
        'current-wheel': href('wheels/current/'),
        wheel: href('wheels/{id}/'),
        'tea-types': href('tea-types/'),
        teas: href('teas/{?archived}'),
        tasting: href('tastings/{id}/'),
        timeline: href('tastings/{?aroma,end,name,page,producer,rating,start,type,zone}'),
        trash: href('trash/'),
      },
      _actions: {
        'create-tea': post('teas/', 'create-tea'),
        'save-tasting': post('tastings/', 'save-tasting'),
        'sign-out': { ...post('session/', 'sign-out'), type: 'none', method: 'DELETE' },
      },
    },
    { headers: { 'Content-Type': media } },
  );
}

beforeEach(() => {
  document.documentElement.dataset.teaApi = 'v2';
  vi.stubGlobal('fetch', transport.mockReset());
});

afterEach(() => {
  resetDiscovery();
  delete document.documentElement.dataset.teaApi;
  vi.unstubAllGlobals();
});

const edit = { name: 'Spring', type: 2, producer: 'Farm' };
const tea = { ...edit, id: 1, type_name: 'Green', archived_at: null };
const old = { ...tea, id: 2, archived_at: '2026-03-01T10:00:00Z' };
const current = () => true;
const headers = { 'Content-Type': media };

function controls(row: typeof tea | typeof old, validator: string) {
  const path = 'teas/' + row.id + '/';
  const archive = row.archived_at === null;
  const transition = archive ? 'archive' : 'reactivate';
  const patch = (input: string) => ({
    ...post(path, input),
    method: 'PATCH',
    validator,
    requires: ['csrf', 'if-match'],
  });
  return {
    _links: { self: href(path) },
    _actions: {
      'edit-tea': patch('edit-tea'),
      [transition]: { ...patch(transition), values: { archive } },
    },
  };
}

function page(row: typeof tea | typeof old, tag: string, next: string | null = null) {
  const self = href(row.archived_at ? 'teas/?archived=true' : 'teas/');
  const url = self.href + '&cursor=' + encodeURIComponent(next ?? '');
  return Response.json(
    {
      data: { results: [row], next },
      _items: { [row.id]: controls(row, tag) },
      _actions: {},
      _links: next ? { self, next: { href: url } } : { self },
    },
    { headers: next ? { ...headers, Link: '<' + url + '>; rel="next"' } : headers },
  );
}

function result(row: typeof tea | typeof old, status = 200) {
  return Response.json({ data: row, ...controls(row, 'self') }, { status, headers });
}

function kinds() {
  return Response.json(
    { data: [{ id: 2, name: 'Green' }], _links: { self: href('tea-types/') }, _actions: {} },
    { headers },
  );
}

test('creates only through the session, then edits or archives with the exact displayed proof', async () => {
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(result(tea, 201))
    .mockResolvedValueOnce(page(tea, '"first"'))
    .mockResolvedValueOnce(kinds())
    .mockResolvedValueOnce(result(tea))
    .mockResolvedValueOnce(page(tea, '"second"'))
    .mockResolvedValueOnce(kinds())
    .mockResolvedValueOnce(result({ ...old, id: 1 }));
  await navigate('v2_session');
  await writeTea(0, edit);
  const [[first], types] = await loadCollection(current);
  expect(first).toEqual({ ...tea, year: null });
  expect(types).toEqual([{ id: 2, name: 'Green' }]);
  const ambiguous = { ...edit, archive: true };
  await expect(writeTea(1, ambiguous, first)).rejects.toThrow('archive');
  await expect(writeTea(1, edit, { ...first })).rejects.toThrow();
  await expect(writeTea(2, edit, first)).rejects.toThrow();
  await expect(writeTea(1, { archive: false }, first)).rejects.toThrow();
  expect(transport).toHaveBeenCalledTimes(4);
  await writeTea(1, edit, first);
  const [[second]] = await loadCollection(current);
  await writeTea(1, { archive: true }, second);
  expect(transport.mock.calls.map(([url, init]) => [url, init?.method])).toEqual([
    ['/api/v2/session/', 'GET'],
    ['/api/v2/teas/', 'POST'],
    ['/api/v2/teas/', 'GET'],
    ['/api/v2/tea-types/', 'GET'],
    ['/api/v2/teas/1/', 'PATCH'],
    ['/api/v2/teas/', 'GET'],
    ['/api/v2/tea-types/', 'GET'],
    ['/api/v2/teas/1/', 'PATCH'],
  ]);
  expect(transport.mock.calls[4][1]).toMatchObject({
    body: JSON.stringify(edit),
    headers: { 'If-Match': '"first"' },
  });
  expect(transport.mock.calls[7][1]).toMatchObject({
    body: '{"archive":true}',
    headers: { 'If-Match': '"second"' },
  });
  await expect(writeTea(1, edit, second)).rejects.toThrow('Missing reviewed tea');
  expect(transport).toHaveBeenCalledTimes(8);
});

test('restore follows the archive continuation and never repeats a stale decision', async () => {
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(page(old, '"one"', 'a/+b'))
    .mockResolvedValueOnce(page({ ...old, id: 3 }, '"last"'))
    .mockResolvedValueOnce(
      Response.json(
        {
          type: 'urn:tea-taster:problem:precondition-failed',
          title: 'Precondition Failed',
          status: 412,
          detail: 'Stale.',
        },
        { status: 412, headers: { 'Content-Type': 'application/problem+json' } },
      ),
    );
  await navigate('v2_session');
  const rows = await loadArchive(current);
  expect(rows.map(({ id }) => id)).toEqual([2, 3]);
  await expect(writeTea(3, { archive: false }, rows[1])).rejects.toMatchObject({ status: 412 });
  expect(transport.mock.calls.map(([url]) => url)).toEqual([
    '/api/v2/session/',
    '/api/v2/teas/?archived=true',
    '/api/v2/teas/?archived=true&cursor=a%2F%2Bb',
    '/api/v2/teas/3/',
  ]);
  expect(transport.mock.calls[3][1]).toMatchObject({
    body: '{"archive":false}',
    headers: { 'If-Match': '"last"', 'X-CSRFToken': 'proof', Accept: media },
  });
});

test('incomplete or misfiltered pages never expose a usable archive', async () => {
  transport
    .mockResolvedValueOnce(session())
    .mockResolvedValueOnce(page(old, '"one"', 'next'))
    .mockResolvedValueOnce(page(tea, '"wrong"'));
  await navigate('v2_session');
  await expect(loadArchive(() => false)).rejects.toThrow('Obsolete');
  await expect(loadArchive(current)).rejects.toThrow('archive');
  expect(transport).toHaveBeenCalledTimes(3);
});
