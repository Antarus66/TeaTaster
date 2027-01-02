import { act, cleanup, renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, test, vi } from 'vitest';

import { offered } from '#verification/openapi/cases/controls.mjs';
import { problemExample } from '#verification/openapi/cases/problems.mjs';
import { navigate, resetDiscovery } from '@/shared/http';
import { useHistory } from '@/features/history/hooks/useHistory';
import { loadHistory, loadTrash, restoreTasting } from '@/features/history/services/historyService';
import { purgeTrash } from '@/features/history/services/purgeConfirmed';
import type {
  HistoryResponse,
  TrashPageResponse,
  TrashQuery,
} from '@/features/history/types/history.types';

const request = vi.fn<typeof fetch>();
const current = () => true;
const tea = { id: 4, name: 'Spring', type: 2, type_name: 'Green', archived_at: null };
const summary = { id: 7, tea, started_at: '2026-01-21T11:23:15Z', tracking: true };
const version = (id: number) => '7f24a845-3786-484e-91e8-' + String(id).padStart(12, '0');
const entry = (id: number) => ({ id, entry_version: version(id) });
const aroma = { id: '855e7d94-6855-45da-8a08-257d8af078b1', en: 'Tea', ua: 'Чай' };

const base = '/api/v2/';
const media = 'application/vnd.tea-taster+json';

function reply(path: string, data: unknown, headers: HeadersInit = {}) {
  const method = path.endsWith('state/') ? 'PATCH' : 'GET';
  const controls = offered({ path: base + path, method }, data);
  return Response.json({ data, ...controls }, { headers: { 'Content-Type': media, ...headers } });
}

function trash(data: { results: unknown[]; next: string | null }) {
  const path = base + 'trash/?cursor=' + encodeURIComponent(data.next ?? '');
  return reply('trash/', data, data.next ? { Link: '<' + path + '>; rel="next"' } : {});
}

async function observeTrash(ids: number[]) {
  for (let i = 0; i < ids.length; i += 100) {
    request.mockResolvedValueOnce(
      trash({
        results: ids.slice(i, i + 100).map((id) => ({ ...summary, ...entry(id) })),
        next: i + 100 < ids.length ? String(i + 100) : null,
      }),
    );
  }

  const rows = await loadTrash(current);
  request.mockClear();
  return rows[0].from;
}

beforeEach(async () => {
  vi.stubGlobal('fetch', request.mockReset());
  const user = {
    id: version(1),
    name: 'Test',
    membership: { key: 'free', name: 'Free', benefits: [], ends_at: null, fallback: null },
    premium_styles: false,
    role: 'member',
    image: null,
  };
  request.mockResolvedValueOnce(reply('session/', { user, csrf: 'proof' }));
  await navigate('v2_session');
  request.mockClear();
});

afterEach(() => {
  cleanup();
  resetDiscovery();
  vi.unstubAllGlobals();
});

test('timeline preserves totals and optional labels, encoding dates, numeric filters and zone', async () => {
  const history: HistoryResponse = {
    total: 82,
    profile_faces: [{ publication_id: 1, revision: 1, drawing: null }],
    results: [
      {
        ...summary,
        profile: { publication_id: 1, groups: [{ number: 3, picks: [aroma.id] }] },
        choices: [{ ...aroma, color: '#67aa11', cs: 'Čaj' }],
      },
    ],
    aromas: [aroma],
  };
  const kinds = [{ id: 2, name: 'Green' }];
  request
    .mockResolvedValueOnce(reply('tastings/', history))
    .mockResolvedValueOnce(reply('tea-types/', kinds));
  const filters = {
    start: '2026-01-18',
    end: '2026-02-01',
    type: '2',
    rating: '4',
    name: 'a & b',
    aroma: aroma.id,
  };
  const [timeline, types] = await loadHistory(filters, 1);
  const url = new URL(String(request.mock.calls[0][0]), 'http://localhost');
  expect(url.pathname).toBe('/api/v2/tastings/');
  expect(Object.fromEntries(url.searchParams)).toEqual({
    ...filters,
    page: '1',
    zone: Intl.DateTimeFormat().resolvedOptions().timeZone,
  });
  expect(request.mock.calls[1][0]).toBe('/api/v2/tea-types/');
  expect(types).toEqual(kinds);
  expect(timeline).toEqual({
    total: 82,
    aromas: [aroma],
    results: [
      {
        ...history.results[0],
        rating: null,
        tea: { ...tea, producer: '', year: null },
        wheel: { id: 1, revision: 1 },
        profile: {
          tree: null,
          tracking: true,
          groups: [{ number: 3, picks: [aroma.id], fields: [] }],
        },
      },
    ],
  });
});

test('trash uses its own page, preserves cursor encoding and stops after obsolescence', async () => {
  const cursor: TrashQuery['cursor'] = 'a:/?';
  const first: TrashPageResponse = { results: [{ ...summary, ...entry(7) }], next: cursor };
  request
    .mockResolvedValueOnce(trash(first))
    .mockResolvedValueOnce(trash({ results: [{ ...summary, ...entry(8), rating: 5 }], next: null }))
    .mockResolvedValueOnce(trash(first));
  const rows = await loadTrash(current);
  expect(rows.map((row) => [row.id, row.rating, row.entry_version])).toEqual([
    [7, null, version(7)],
    [8, 5, version(8)],
  ]);
  expect(request.mock.calls[1][0]).toBe('/api/v2/trash/?cursor=a%3A%2F%3F');
  await expect(loadTrash(() => false)).rejects.toThrow('Obsolete request');
  expect(request).toHaveBeenCalledTimes(3);
});

test('a later page missing proof cannot make even the first page purgeable', async () => {
  request
    .mockResolvedValueOnce(trash({ results: [{ ...summary, ...entry(7) }], next: 'more' }))
    .mockResolvedValueOnce(trash({ results: [{ ...summary, id: 8 }], next: null }));
  await expect(loadTrash(current)).rejects.toThrow();
  expect(request.mock.calls.map(([, options]) => options?.method)).toEqual(['GET', 'GET']);
});

test('stale entries stop the purge without retrying a later batch', async () => {
  const from = await observeTrash(Array.from({ length: 101 }, (_, i) => i + 1));
  const problem = problemExample('POST', base + 'trash/purges/', 409, undefined);
  request.mockResolvedValueOnce(
    Response.json(problem.valid[0], { status: 409, headers: { 'Content-Type': problem.media } }),
  );
  await expect(
    purgeTrash(
      Array.from({ length: 101 }, (_, i) => entry(i + 1)),
      current,
      from,
    ),
  ).rejects.toMatchObject({
    status: 409,
  });
  expect(request).toHaveBeenCalledOnce();
});

test('restore checks returned state and purge sends the reviewed batches with empty successes', async () => {
  const from = await observeTrash([7]);
  request.mockResolvedValueOnce(
    reply('tastings/{id}/state/', { state: 'active' }, { ETag: '"active"' }),
  );
  await restoreTasting(7, from);
  expect(request).toHaveBeenCalledExactlyOnceWith(
    base + 'tastings/7/state/',
    expect.objectContaining({ method: 'PATCH', body: '{"state":"active"}' }),
  );
  const ids = Array.from({ length: 201 }, (_, i) => i + 10);
  const target = await observeTrash(ids);
  request.mockImplementation(async () => new Response(null, { status: 204 }));
  const payload = (batch: number[]) =>
    JSON.stringify({
      ids: batch,
      entry_versions: Object.fromEntries(batch.map((id) => [id, version(id)])),
    });
  await purgeTrash(ids.map(entry), current, target);
  expect(request.mock.calls.map(([path, init]) => [path, init?.method, init?.body])).toEqual([
    ['/api/v2/trash/purges/', 'POST', payload(ids.slice(0, 100))],
    ['/api/v2/trash/purges/', 'POST', payload(ids.slice(100, 200))],
    ['/api/v2/trash/purges/', 'POST', payload(ids.slice(200))],
  ]);
});

test('a late timeline cannot replace the latest page', async () => {
  const delayed = Promise.withResolvers<Response>();
  const newest = { total: 25, results: [], aromas: [], profile_faces: [] };
  const expected = { total: 25, results: [], aromas: [] };
  const next =
    base +
    'tastings/?page=2&zone=' +
    encodeURIComponent(Intl.DateTimeFormat().resolvedOptions().timeZone);
  const data = { ...newest, total: 24 };
  const controls = offered({ path: base + 'tastings/', method: 'GET' }, data);
  const first = Response.json(
    { ...controls, data, _links: { ...controls._links, next: { href: next } } },
    { headers: { 'Content-Type': media, Link: '<' + next + '>; rel="next"' } },
  );
  request
    .mockResolvedValueOnce(first)
    .mockResolvedValueOnce(reply('tea-types/', []))
    .mockReturnValueOnce(delayed.promise)
    .mockResolvedValueOnce(reply('tea-types/', []))
    .mockResolvedValueOnce(reply('tastings/', newest))
    .mockResolvedValueOnce(reply('tea-types/', []));
  const { result } = renderHook(useHistory);
  await waitFor(() => expect(result.current.canNext).toBe(true));
  act(() => result.current.refresh());
  await waitFor(() => expect(request).toHaveBeenCalledTimes(4));
  act(() => result.current.goToPage(2));
  await waitFor(() => expect(result.current.data).toEqual(expected));
  await act(async () => delayed.resolve(reply('tastings/', { ...newest, total: 1 })));
  expect(result.current.page).toBe(2);
  expect(result.current.data).toEqual(expected);
  expect(result.current.pending).toBe(false);
});
